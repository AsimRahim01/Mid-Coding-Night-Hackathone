const { createClient } = supabase;

const supaBase_Anon_Key = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzdWVveHR3dWVuc2tteHpyeWh2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxOTc4OTAsImV4cCI6MjA4NTc3Mzg5MH0.D861fY6lcusCONbpJfmKtV2iscnurSNRc__9FwL14XM`
const supaBase_Url = `https://isueoxtwuenskmxzryhv.supabase.co`

const supabaseClient = createClient(
    supaBase_Url,
    supaBase_Anon_Key
);
// Protected Route
const { data: { user } } = await supabaseClient.auth.getUser()

document.getElementById('addBtn').addEventListener('click', addPatient)


async function addPatient() {

    let name = document.getElementById('name').value;
    let age = document.getElementById('age').value;
    let gender = document.getElementById('gender').value;
    let history = document.getElementById('history').value;

    if (!name || !age || !gender) {
        alert("All FIeld Required")
        return
    }


    await supabaseClient.from('patients').insert([{ name, age, gender, history }])
  
    alert("Patient Succesfully Added")
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    loadPatients()
    window.location.href = 'dashboard.html'
}

async function loadPatients() {
    const { data } = await supabaseClient.from('patients').select('*')
    let html = ''
    data.forEach(p => {
        html += `<div class="card">${p.name} - ${p.age}</div>`
    })
    document.getElementById('patientList').innerHTML = html
}

loadPatients()