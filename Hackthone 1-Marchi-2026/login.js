const { createClient } = supabase;

const supaBase_Anon_Key = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzdWVveHR3dWVuc2tteHpyeWh2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxOTc4OTAsImV4cCI6MjA4NTc3Mzg5MH0.D861fY6lcusCONbpJfmKtV2iscnurSNRc__9FwL14XM`
const supaBase_Url = `https://isueoxtwuenskmxzryhv.supabase.co`

const supabaseClient = createClient(
    supaBase_Url,
    supaBase_Anon_Key
);
document.getElementById('loginBtn').addEventListener('click', login)
async function login() {

    const email = document.getElementById('email').value
    const password = document.getElementById('password').value

    if (!email || !password) {
        alert("All fields required")
        return
    }
    if (password.length < 8) {
        alert("Password Must Contain 8 Letter")
        return
    }
    if (!email.includes("@")) {
        alert(`Email Must Contain @`)
        return
    }

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
    })

    if (error) {
        alert(error.message)
        return
    }

    // Get Role
    const { data: userData } = await supabaseClient
        .from('users')
        .select('role')
        .eq('id', data.user.id)
        .single()

    if (!userData) {
        alert("Role not assigned")
        return
    }
    window.location.href = 'dashboard.html'

}