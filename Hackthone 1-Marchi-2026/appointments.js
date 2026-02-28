const { createClient } = supabase;

const supaBase_Anon_Key = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzdWVveHR3dWVuc2tteHpyeWh2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxOTc4OTAsImV4cCI6MjA4NTc3Mzg5MH0.D861fY6lcusCONbpJfmKtV2iscnurSNRc__9FwL14XM`
const supaBase_Url = `https://isueoxtwuenskmxzryhv.supabase.co`

const supabaseClient = createClient(
    supaBase_Url,
    supaBase_Anon_Key
);
// Protected
const { data: { user } } = await supabaseClient.auth.getUser()
// if (!user) window.location.href = '../../index.html'

document.getElementById('bookBtn').addEventListener('click', bookAppointment)

async function bookAppointment() {
    const patient_id = document.getElementById('patient_id').value
    const date = document.getElementById('date').value

    if (!patient_id || !date) {
        alert("Field Must Required")
        return
    }
    await supabaseClient.from('appointments').insert([
        { patient_id, date, status: 'pending' }
    ])
    window.location.href = 'dashboard.html'
    loadAppointments()
}

async function loadAppointments() {
    const { data } = await supabaseClient.from('appointments').select('*')
    let html = ''
    data.forEach(a => {
        html += `<div class="card">
            Patient: ${a.patient_id} <br>
            Date: ${a.date} <br>
            Status: ${a.status}
        </div>`
    })
    document.getElementById('appointmentList').innerHTML = html
}

loadAppointments()