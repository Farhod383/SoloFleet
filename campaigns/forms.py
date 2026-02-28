from django import forms

class SubmissionForm(forms.Form):
    full_name = forms.CharField(max_length=150, label="Ism-familiya")
    phone = forms.CharField(max_length=30, label="Telefon")
    vehicle_plate = forms.CharField(max_length=30, required=False, label="Mashina raqami (ixtiyoriy)")
    message = forms.CharField(required=False, widget=forms.Textarea, label="Izoh (ixtiyoriy)")