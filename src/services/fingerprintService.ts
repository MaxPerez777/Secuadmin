import axios from 'axios';

export const registerFingerprint = async (employeeId: string, name: string) => {
  try {
    const response = await axios.post('http://localhost:8000/api/asistencia/usuario/agregar/', {
      employee_id: employeeId,
      name: name,
      privilege: 0
    });
    return response.data;
  } catch (error) {
    console.error('Error registering fingerprint:', error);
    throw error;
  }
};