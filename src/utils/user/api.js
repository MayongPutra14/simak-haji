import { FINANCE_ALL_VALUE, FINANCE_PER_PAGE } from '../helpers/constant';
import { api } from '../api/client';
import {
  readCsrfCookie,
  setAccessToken,
  setCsrfToken,
} from '../../features/auth/authTokenStore';

export { api };

export const loginApi = async (user) => {
  try {
    const payload = {
      nomor_porsi: user.porsiNumber,
      password: user.password,
    };

    const response = await api.post('login.php', payload);
    const responseData = response.data;
    const loginData = responseData?.data;

    if (responseData?.status === 'success' && loginData?.accessToken) {
      setAccessToken(loginData.accessToken);
      setCsrfToken(loginData.csrfToken || readCsrfCookie());
    }

    return responseData;
  } catch (error) {
    const rawRetryAfter = error.response?.headers?.['retry-after'];
    const parsedRetryAfter = Number(rawRetryAfter);
    const retryAfter =
      rawRetryAfter !== undefined &&
      rawRetryAfter !== null &&
      rawRetryAfter !== '' &&
      Number.isFinite(parsedRetryAfter)
        ? parsedRetryAfter
        : null;

    return {
      status: 'failed',
      statusCode: error.response?.status ?? null,
      retryAfter,
      message: error.response?.data?.message || 'Login gagal.',
    };
  }
};

export const registerAPI = async (data) => {
  if (!data)
    return {
      status: 'failed',
      message: 'Mohon untuk mengisi data terlebih dahulu',
    };

  try {
    const bodyPayload = {
      nama: data.name,
      nomor_porsi: data.porsiNumber,
      whatsapp: data.whatsappNumber,
      password: data.password,
    };

    const response = await api.post('register.php', bodyPayload);
    if (
      response.data?.status === 'failed' ||
      response.data?.status === 'error'
    ) {
      return {
        status: 'failed',
        message:
          response.data?.message ||
          'Pendaftaran akun gagal, silahkan coba lagi',
      };
    }

    return {
      status: 'success',
      message: response.data?.message || 'Akun berhasil dibuat.',
    };
  } catch (error) {
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      'Terjadi kesalahan pada server.';

    return {
      status: 'error',
      message: errorMessage,
    };
  }
};

export const updateProfileIdentity = async (userId, formData) => {
  if (!formData)
    throw new Error('Sesi login tidak valid, silahkan login kembali.');

  // PREPARE MULTIPART FORM DATA
  const payload = new FormData();

  // ATTACH MANDATORY PARAMETERS
  payload.append('user_id', userId);
  payload.append('action', 'update_user_profile');
  payload.append('is_completed', 'true');

  // APPEND FORM DATA FIELDS TO PAYLOAD
  Object.keys(formData).forEach((key) => {
    const value = formData[key];
    if (value !== null && value !== undefined) {
      payload.append(key, value);
    }
  });

  // SEND MULTIPART REQUEST
  const response = await api.post('user.php', payload, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  if (response?.status === 'failed' || response?.status === 'error') {
    throw new Error(response.data?.message || 'Gagal memperbarui profile');
  }

  return response.data;
};

export const getUserGlobalProfile = () => {
  const globalProfile = localStorage.getItem('user');
  if (!globalProfile) return null;

  try {
    return JSON.parse(globalProfile);
  } catch (error) {
    console.error('Error fetching global data:', error);
    return globalProfile;
  }
};

export const getUserProfile = async (userId) => {
  try {
    const response = await api.post('user.php', {
      action: 'get_profile',
      user_id: userId,
    });

    return response.data;
  } catch (error) {
    console.error('Error fetching profile data:', error);
    return null;
  }
};

export const getScheduleDashboard = async (userId, eventId) => {
  if (!userId) throw new Error('User ID tidak ditemukan');
  try {
    const response = await api.post('user.php', {
      action: 'get_event_dashboard',
      user_id: userId,
      event_di: eventId,
    });

    if (response.status === 'error' || response.status === 'failed') {
      throw new Error('Terjadi error ketika mengambil data acara');
    }

    return response.data;
  } catch (error) {
    throw new Error(error.message || 'Terjadi kesalahan jaringan.', {
      cause: error,
    });
  }
};

export const getSchedules = async (userId) => {
  if (!userId) throw new Error('User ID tidak ditemukan');
  try {
    const response = await api.post('user.php', {
      action: 'get_events',
      user_id: userId,
    });

    return response.data;
  } catch (error) {
    console.error('Error fetching schedules:', error);
    throw new Error('Gagal mengambil jadwal', { cause: error });
  }
};

export const getMyAttendance = async () => {
  try {
    // NO user_id IS SENT: THE PHP SESSION COOKIE IDENTIFIES THE JAMAAH (PRD 7.4)
    const response = await api.post('user.php', {
      action: 'get_my_attendance',
    });

    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.message || 'Gagal memuat riwayat absensi.';

    throw new Error(message, { cause: error });
  }
};

export const attendanceAPI = async (payload) => {
  if (!payload)
    return {
      status: 'failed',
      message: 'Absen gagal, data tidak ada',
    };

  const bodyPayload = {
    action: 'submit_attendance',
    ...payload,
  };
  const response = await api.post('user.php', bodyPayload);

  return response.data;
};

// JAMAAH FINANCE — READ-ONLY ACTIONS (docs/finance-simak/jamaah/api-contract.md §5)
// NO user_id AND NO QUERY STRING: THE PHP SESSION IDENTIFIES THE CALLER.
export const getMyFinanceSummary = async ({
  previewLimit = 5,
  recentLimit = 5,
} = {}) => {
  try {
    const response = await api.post('user.php', {
      action: 'get_my_finance_summary',
      previewLimit,
      recentLimit,
    });

    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.message || 'Gagal memuat ringkasan keuangan.';

    throw new Error(message, { cause: error });
  }
};

export const getMyPaymentObligations = async ({
  search = '',
  category = FINANCE_ALL_VALUE,
  status = FINANCE_ALL_VALUE,
  page = 1,
  perPage = FINANCE_PER_PAGE,
} = {}) => {
  try {
    const response = await api.post('user.php', {
      action: 'get_my_payment_obligations',
      search,
      category,
      status,
      page,
      perPage,
    });

    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.message || 'Gagal memuat kewajiban pembayaran.';

    throw new Error(message, { cause: error });
  }
};

export const getMyPaymentHistory = async ({
  search = '',
  category = FINANCE_ALL_VALUE,
  year = FINANCE_ALL_VALUE,
  page = 1,
  perPage = FINANCE_PER_PAGE,
} = {}) => {
  try {
    const response = await api.post('user.php', {
      action: 'get_my_payment_history',
      search,
      category,
      year,
      page,
      perPage,
    });

    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.message || 'Gagal memuat riwayat pembayaran.';

    throw new Error(message, { cause: error });
  }
};

export const getSarIdrRate = async () => {
  try {
    const response = await api.post('user.php', {
      action: 'get_exchange_rate',
      base: 'SAR',
      quote: 'IDR',
    });

    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.message || 'Gagal memuat kurs referensi.';

    throw new Error(message, { cause: error });
  }
};
