const { createClient } = supabase;

const supaBase_Anon_Key = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzdWVveHR3dWVuc2tteHpyeWh2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxOTc4OTAsImV4cCI6MjA4NTc3Mzg5MH0.D861fY6lcusCONbpJfmKtV2iscnurSNRc__9FwL14XM`
const supaBase_Url = `https://isueoxtwuenskmxzryhv.supabase.co`

const supabaseClient = createClient(
    supaBase_Url,
    supaBase_Anon_Key
);

document.getElementById('saveBtn').addEventListener('click', savePrescription)
document.getElementById('pdfBtn').addEventListener('click', generatePDF)

async function savePrescription() {
    const patient_id = document.getElementById('patient_id').value
    const medicine = document.getElementById('medicine').value
    const dosage = document.getElementById('dosage').value
    const notes = document.getElementById('notes').value

    if (!patient_id || !medicine || !dosage || !notes) {
        alert("All fields required")
        return
    }
    await supabaseClient.from('prescriptions').insert([
        { patient_id, medicine, dosage, notes }
    ])

    alert('Prescription Saved')
}

function generatePDF() {
    const { jsPDF } = window.jspdf
    const doc = new jsPDF()

    doc.text("Prescription", 10, 10)
    doc.text("Medicine: " + medicine.value, 10, 20)
    doc.text("Dosage: " + dosage.value, 10, 30)
    doc.text("Notes: " + notes.value, 10, 40)

    doc.save("prescription.pdf")
}