import axios from 'axios';
import { BASE_URL_RUPA, BASIC_AUTH, ENCRYPTED_ACCESS_CODE_RUPA } from './config';

export const apiRupa = axios.create({
    baseURL: BASE_URL_RUPA,
    headers: { Authorization: `Basic ${BASIC_AUTH}` },
    maxBodyLength: Infinity,
});

// Request interceptor to add accessCode to all requests
apiRupa.interceptors.request.use(
    config => {
        if (!config.params) {
            config.params = {};
        }
        if (!config.params.accessCode) {
            config.params.accessCode = ENCRYPTED_ACCESS_CODE_RUPA;
        }
        return config;
    },
    err => Promise.reject(err)
);

apiRupa.interceptors.response.use(
    res => res,
    err => {
        if (err.response) {
            console.error('API Response Error', {
                url: err.config.url,
                status: err.response.status,
                data: err.response.data,
            });
        } else if (err.request) {
            console.error('API No Response', {
                url: err.config.url,
                request: err.request,
            });
        } else {
            console.error('API Setup Error', err.message);
        }
        return Promise.reject(err);
    }
);

// export const api = axios.create({
//     baseURL: BASE_URL,
//     headers: { Authorization: `Basic ${BASIC_AUTH}` },
//     maxBodyLength: Infinity,
// });

// api.interceptors.response.use(
//     res => res,
//     err => {
//         if (err.response) {
//             console.error('API Response Error', {
//                 url: err.config.url,
//                 status: err.response.status,
//                 data: err.response.data,
//             });
//         } else if (err.request) {
//             console.error('API No Response', {
//                 url: err.config.url,
//                 request: err.request,
//             });
//         } else {
//             console.error('API Setup Error', err.message);
//         }
//         return Promise.reject(err);
//     }
// );

// export const apiEcom = axios.create({
//     baseURL: BASE_URL_ECOM,
//     headers: { Authorization: `Basic ${BASIC_AUTH}` },
//     maxBodyLength: Infinity,
// });

// apiEcom.interceptors.response.use(
//     res => res,
//     err => {
//         if (err.response) {
//             console.error('API Response Error', {
//                 url: err.config.url,
//                 status: err.response.status,
//                 data: err.response.data,
//             });
//         } else if (err.request) {
//             console.error('API No Response', {
//                 url: err.config.url,
//                 request: err.request,
//             });
//         } else {
//             console.error('API Setup Error', err.message);
//         }
//         return Promise.reject(err);
//     }
// );