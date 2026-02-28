
const { createClient } = supabase;

const supaBase_Anon_Key = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzdWVveHR3dWVuc2tteHpyeWh2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxOTc4OTAsImV4cCI6MjA4NTc3Mzg5MH0.D861fY6lcusCONbpJfmKtV2iscnurSNRc__9FwL14XM`;
const supaBase_Url = `https://isueoxtwuenskmxzryhv.supabase.co`;

const sb = createClient(supaBase_Url, supaBase_Anon_Key);

// ✅ Helper functions
async function requireAuth() {
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { window.location.href = 'login.html'; return null; }
    return user;
}

async function getUserProfile(userId) {
    const { data } = await sb.from('users').select('*').eq('id', userId).single();
    return data;
}

function getInitials(name) {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function avatarColor(name) {
    const colors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
    return colors[(name || '').charCodeAt(0) % colors.length];
}

function formatDate(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' });
}
(async () => {
    const user = await requireAuth();

    if (!user) return;

    const profile = await getUserProfile(user.id);
    if (!profile) { await sb.auth.signOut(); window.location.href = 'login.html'; return; }

    initUI(profile, user);
    setGreeting(profile);
    setDate();
    await loadStats();
    await loadRecentAppointments();
    await loadRecentPatients();
    await loadTodaySchedule();
})();

function initUI(profile, user) {
    const name = profile?.name || user.email;
    document.getElementById('user-name').textContent = name;
    document.getElementById('user-role').textContent = profile?.role || '—';

    const av = document.getElementById('user-avatar');
    av.textContent = getInitials(name);
    av.style.background = `linear-gradient(135deg, ${avatarColor(name)}, ${avatarColor(name + '1')})`;

    document.getElementById('logout-btn').addEventListener('click', async () => {
        await sb.auth.signOut();
        window.location.href = 'login.html'
    });

    // Mobile menu
    document.getElementById('menu-toggle').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
        const sidebar = document.getElementById('sidebar');
        const toggle = document.getElementById('menu-toggle');
        if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });
}

function setGreeting(profile) {
    const h = new Date().getHours();
    const time = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const name = profile?.name?.split(' ')[0] || '';
    document.getElementById('greeting-text').textContent = `${time}${name ? ', ' + name : ''} 👋`;
}

function setDate() {
    document.getElementById('today-date').textContent = new Date().toLocaleDateString('en-PK', {
        weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
    });
}

async function loadStats() {
    const today = new Date().toISOString().split('T')[0];

    const [
        { count: patients },
        { count: appts },
        { count: rx },
        { count: pending }
    ] = await Promise.all([
        sb.from('patients').select('id', { count: 'exact', head: true }),
        sb.from('appointments').select('id', { count: 'exact', head: true })
            .gte('appointment_date', today + 'T00:00:00')
            .lte('appointment_date', today + 'T23:59:59'),
        sb.from('prescriptions').select('id', { count: 'exact', head: true }),
        sb.from('appointments').select('id', { count: 'exact', head: true }).eq('status', 'pending')
    ]);

    animateCount('s-patients', patients || 0);
    animateCount('s-appts', appts || 0);
    animateCount('s-rx', rx || 0);
    animateCount('s-pending', pending || 0);
}

function animateCount(id, target) {
    const el = document.getElementById(id);
    if (!el) return;
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 30));
    const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = current;
        if (current >= target) clearInterval(timer);
    }, 30);
}

async function loadRecentAppointments() {
    const { data } = await sb
        .from('appointments')
        .select('*, patients(name)')
        .order('appointment_date', { ascending: false })
        .limit(6);

    const el = document.getElementById('appt-list');

    if (!data?.length) {
        el.innerHTML = '<div class="empty-msg"><span>📅</span>No appointments yet</div>';
        return;
    }

    el.innerHTML = data.map(a => `
        <div class="appt-item">
            <div class="appt-dot dot-${a.status || 'pending'}"></div>
            <div class="appt-info">
                <div class="appt-name">${a.patients?.name || '—'}</div>
                <div class="appt-meta">${a.reason || 'General checkup'} · ${formatDate(a.appointment_date)}</div>
            </div>
            <span class="appt-badge badge-${a.status || 'pending'}">${a.status || 'pending'}</span>
        </div>
    `).join('');
}

async function loadRecentPatients() {
    const { data } = await sb
        .from('patients')
        .select('id, name, age, gender, blood_group, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

    const el = document.getElementById('patient-list');

    if (!data?.length) {
        el.innerHTML = '<div class="empty-msg"><span>👥</span>No patients added yet</div>';
        return;
    }

    el.innerHTML = data.map(p => `
        <div class="patient-item" onclick="window.location.href='patients.html'">
            <div class="p-ava" style="background:${avatarColor(p.name)}">${getInitials(p.name)}</div>
            <div class="p-info">
                <div class="p-name">${p.name}</div>
                <div class="p-meta">${p.age ? p.age + ' yrs' : '—'} · ${p.gender || '—'} ${p.blood_group ? '· ' + p.blood_group : ''}</div>
            </div>
            <div class="p-date">${formatDate(p.created_at)}</div>
        </div>
    `).join('');
}

async function loadTodaySchedule() {
    const today = new Date().toISOString().split('T')[0];

    const { data } = await sb
        .from('appointments')
        .select('*, patients(name)')
        .gte('appointment_date', today + 'T00:00:00')
        .lte('appointment_date', today + 'T23:59:59')
        .neq('status', 'cancelled')
        .order('appointment_date', { ascending: true });

    const countEl = document.getElementById('todays-count');
    const el = document.getElementById('today-schedule');

    countEl.textContent = data?.length ? `${data.length} appointment${data.length > 1 ? 's' : ''} today` : 'No appointments today';

    if (!data?.length) {
        el.innerHTML = '<div class="empty-msg"><span>✅</span>All clear for today</div>';
        return;
    }

    el.innerHTML = data.map(a => {
        const time = a.appointment_date
            ? new Date(a.appointment_date).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })
            : '—';
        return `
            <div class="sched-item">
                <div class="sched-time">${time}</div>
                <div class="sched-info">
                    <div class="sched-name">${a.patients?.name || '—'}</div>
                    <div class="sched-reason">${a.reason || 'General checkup'}</div>
                </div>
                <span class="appt-badge badge-${a.status}">${a.status}</span>
            </div>
        `;
    }).join('');
}

// Global search
document.getElementById('global-search').addEventListener('input', async (e) => {
    const q = e.target.value.trim();
    if (q.length < 2) return;
    const { data } = await sb.from('patients').select('id, name').ilike('name', `%${q}%`).limit(5);
    if (data?.length) {
        window.location.href = `patients.html`;
    }
});