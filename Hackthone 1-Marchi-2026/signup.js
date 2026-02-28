const { createClient } = supabase;

const supaBase_Anon_Key = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzdWVveHR3dWVuc2tteHpyeWh2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxOTc4OTAsImV4cCI6MjA4NTc3Mzg5MH0.D861fY6lcusCONbpJfmKtV2iscnurSNRc__9FwL14XM`
const supaBase_Url = `https://isueoxtwuenskmxzryhv.supabase.co`

const supabaseClient = createClient(
    supaBase_Url,
    supaBase_Anon_Key
);

document.getElementById('signupBtn').addEventListener('click', signup)

async function signup() {

    const email = document.getElementById('email').value
    const password = document.getElementById('password').value
    const role = document.getElementById('role').value

    if (!email || !password || !role) {
        alert("All fields required")
        return
    }
    if (!email.includes("@")) {
        alert("Email Must Contain @")
        return
    }

    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password
    })

    if (error) {
        alert(error.message)
        return
    }

    // Insert Role in Users Table
    const { error: roleError } = await supabaseClient
        .from('users')
        .insert([
            { id: data.user.id, email, password, role }
        ])

    if (roleError) {
        alert(roleError.message)
        return
    }

    alert("Signup Successful! Please Login")
    window.location.href = 'login.html'
}