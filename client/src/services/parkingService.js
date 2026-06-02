import axios from 'axios';

const API_URL = 'http://localhost:5002/api/parking';

const getAuthHeader = () => {
    const user = JSON.parse(localStorage.getItem('parking_user'));
    if (user && user.token) {
        return { Authorization: `Bearer ${user.token}` };
    }
    return {};
};

const getAllParkings = async () => {
    const response = await axios.get(`${API_URL}/allparking`, { headers: getAuthHeader() });
    return response.data;
};

const registerParking = async (parkingData) => {
    const response = await axios.post(`${API_URL}/register`, parkingData, { headers: getAuthHeader() });
    return response.data;
};

const getParkingByCode = async (code) => {
    const response = await axios.get(`${API_URL}/${code}`, { headers: getAuthHeader() });
    return response.data;
};

export default {
    getAllParkings,
    registerParking,
    getParkingByCode
};
