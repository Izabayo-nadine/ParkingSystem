import axios from 'axios';

const API_URL = 'http://localhost:5004/api/reports';

const getAuthHeader = () => {
    const user = JSON.parse(localStorage.getItem('parking_user'));
    if (user && user.token) {
        return { Authorization: `Bearer ${user.token}` };
    }
    return {};
};

const getEntryReports = async (startDate, endDate, page = 1) => {
    const response = await axios.get(`${API_URL}/entries`, { 
        headers: getAuthHeader(),
        params: { startDate, endDate, page }
    });
    return response.data;
};

const getExitReports = async (startDate, endDate, page = 1) => {
    const response = await axios.get(`${API_URL}/exits`, { 
        headers: getAuthHeader(),
        params: { startDate, endDate, page }
    });
    return response.data;
};

const emailReport = async (startDate, endDate, type) => {
    const response = await axios.post(`${API_URL}/email`, { startDate, endDate, type }, { 
        headers: getAuthHeader()
    });
    return response.data;
};

export default {
    getEntryReports,
    getExitReports,
    emailReport
};
