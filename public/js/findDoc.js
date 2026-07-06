async function addDoc() {
    const token = sessionStorage.getItem('mediconnect_token');
    const spec = document.getElementById("search-input").value;
    if (!token) {
      window.toast && window.toast.error('Not authenticated', 'Please log in to search.');
      return;
    }

    try {
      const response = await fetch('/api/patient/find-doctors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ spec })
      });

      const resData = await response.json();
      const docList = document.getElementById('docList');
      docList.innerHTML = '';

      if (resData.success) {
        const doctors = resData.data;
        if (doctors.length === 0) {
            docList.innerHTML = '<p class="text-muted">No doctors found for this specialization.</p>';
            return;
        }

        let html = '';
        doctors.forEach(doctor => {
            html += `
            <div class="doctor-card">
              <div class="doctor-avatar">${doctor.name.charAt(0).toUpperCase()}</div>
              <div class="doctor-info">
                <div class="doctor-name">Dr. ${doctor.name}</div>
                <div class="doctor-specialization">${doctor.specialization}</div>
                <div class="doctor-address">${doctor.address}</div>
              </div>
              <button class="btn btn-primary btn-sm" onclick="bookAppointment('${doctor._id}')">Book</button>
            </div>`;
        });
        docList.innerHTML = html;
      } else {
        window.toast && window.toast.error('Search failed', resData.message || 'Could not fetch doctors.');
      }
    } catch (error) {
      console.error('Error:', error);
      window.toast && window.toast.error('Error', 'An error occurred during search.');
    }
}


async function bookAppointment(doctorId) {
    const token = sessionStorage.getItem('mediconnect_token');
    
    if (!token) {
      window.toast && window.toast.error('Not authenticated', 'Please log in to book.');
      return;
    }

    try {
      const response = await fetch('/api/patient/book-appointment', {
        method: 'POST', 
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ doctorId }) 
      });

      const resData = await response.json();

      if (resData.success) {
        window.toast && window.toast.success('Success', 'Appointment booked successfully.');
        setTimeout(() => {
            window.location.href = '/patientPortal';
        }, 1500);
      } else {
        window.toast && window.toast.error('Booking failed', resData.message || 'Could not book appointment.');
      }
    } catch (error) {
      console.error('Error:', error);
      window.toast && window.toast.error('Error', 'An error occurred during booking.');
    }
}

