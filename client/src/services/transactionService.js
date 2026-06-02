import axios from 'axios';

const API_URL = 'http://localhost:5003/api/transactions';

const getAuthHeader = () => {
    const user = JSON.parse(localStorage.getItem('parking_user'));
    if (user && user.token) {
        return { Authorization: `Bearer ${user.token}` };
    }
    return {};
};

const registerEntry = async (entryData) => {
    const response = await axios.post(`${API_URL}/entry`, entryData, { headers: getAuthHeader() });
    return response.data;
};

const registerExit = async (exitData) => {
    const response = await axios.post(`${API_URL}/exit`, exitData, { headers: getAuthHeader() });
    return response.data;
};

const getAllTransactions = async () => {
    const response = await axios.get(API_URL, { headers: getAuthHeader() });
    return response.data;
};

export default {
    registerEntry,
    registerExit,
    getAllTransactions
};
