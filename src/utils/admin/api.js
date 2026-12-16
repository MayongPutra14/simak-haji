import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: BASE_URL,
  // SEND PHPSESSID SO THE BACKEND CAN RESOLVE THE CALLER (CONTRACT 1.1)
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getAdminUsersData = async () => {
  try {
    const response = await api.post('admin.php', {
      action: 'get_users_list',
    });

    if (!response.data) {
      throw new Error('Data jamaah tidak ditemukan');
    }

    return response.data;
  } catch (error) {
    console.error('Error fetching users data:', error);
    throw error;
  }
};

export const getUserDetail = async (userId) => {
  if (!userId) return null;

  try {
    const response = await api.post('admin.php', {
      user_id: userId,
      action: 'get_user_detail',
    });

    return response.data?.data || null;
  } catch (error) {
    console.error('Failed to get jamaah profile:', error);
    throw new Error('Gagal mengambil data profil jamaah', { cause: error });
  }
};

export const createBasicAccount = async (formData) => {
  if (!formData) return null;
  try {
    const payload = {
      action: 'create_user',
      ...formData,
    };

    const response = await api.post('admin.php', payload);
    if (
      response.data?.status === 'failed' ||
      response.data?.status === 'error'
    ) {
      throw new Error(response.data?.message || 'Gagal membuat akun baru');
    }

    return response.data;
  } catch (error) {
    console.error('Error creating user account:', error);
    throw error;
  }
};

export const updateProfile = async (userId, payload) => {
  if (!userId || !payload) return null;
  try {
    const bodyPayload = {
      user_id: String(userId),
      action: 'update_user_profile',
      ...payload,
    };

    const response = await api.post('admin.php', bodyPayload);

    if (
      response.data?.status === 'failed' ||
      response.data?.status === 'error'
    ) {
      throw new Error(response.data?.message || 'Gagal memperbarui profil');
    }
    return response.data;
  } catch (error) {
    const serverMessage = error.response?.data?.message || error.message;
    throw new Error(serverMessage, { cause: error });
  }
};

export const updateDocuments = async (userId, payload) => {
  if (!userId || !payload) return null;
  try {
    const bodyPayload = {
      user_id: userId,
      action: 'update_document',
      isCompleted: 1,
      ...payload,
    };

    const response = await api.post('admin.php', bodyPayload);
    if (
      response.data?.status === 'failed' ||
      response.data?.status === 'error'
    ) {
      throw new Error(response.data?.message || 'Gagal memperbarui dokumen');
    }
    return response.data;
  } catch (error) {
    console.error('Error updating documents:', error);
    throw error;
  }
};

export const deleteAdminUserData = async (userId) => {
  if (!userId) {
    return null;
  }

  try {
    const payload = {
      action: 'delete_user',
      user_id: userId,
    };
    const response = await api.post('admin.php', payload);
    if (
      response.data?.status === 'failed' ||
      response.data?.status === 'error'
    ) {
      throw new Error(response.data?.message || 'Gagal membuat akun baru');
    }

    return response.data;
  } catch (error) {
    console.error('Error deleting users data:', error);
    throw error;
  }
};

export const updateUserProfile = async (userId, formData) => {
  if (!userId || !formData) return null;

  try {
    const bodyPayload = {
      user_id: userId,
      action: 'edit_user',
      ...formData,
    };

    const response = await api.post('admin.php', bodyPayload);
    if (
      response.data?.status === 'failed' ||
      response.data?.status === 'error'
    ) {
      throw new Error(response.data?.message || 'Gagal update profil jamaah');
    }

    return response.data;
  } catch (error) {
    console.error('Error updating users data:', error);
    throw error;
  }
};

// EVENT CRUD
export const createEventAPI = async (payload) => {
  if (!payload)
    return {
      status: 'failed',
      message:
        'Tidak dapat membuat event, pastikan data event terisi dengan baik.',
    };

  try {
    let finalPayload;
    let config = {};

    if (payload instanceof FormData) {
      finalPayload = payload;
      if (!finalPayload.has('action')) {
        finalPayload.append('action', 'create_event');
      }

      // Overwrite Header Content-Type agar Axios/Browser otomatis menyusun Multipart Boundary
      config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };
    } else {
      finalPayload = {
        action: 'create_event',
        ...payload,
      };
    }

    const response = await api.post('admin.php', finalPayload, config);

    if (
      response.data?.status === 'failed' ||
      response.data?.status === 'error'
    ) {
      return {
        status: 'failed',
        message:
          response.data?.message || 'Gagal membuat event. Silahkan coba lagi',
      };
    }

    return response.data;
  } catch (error) {
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      'Terjadi kesalahan pada server';

    return {
      status: 'error',
      message: errorMessage,
    };
  }
};

export const getEventsAPI = async () => {
  const response = await api.post('admin.php', {
    action: 'get_events',
  });

  return response.data;
};

export const getEventDetailAPI = async (eventId) => {
  if (!eventId)
    return {
      status: 'failed',
      message: 'Id event tidak ditemukan',
    };

  const response = await api.post('admin.php', {
    id: Number(eventId),
    action: 'get_event_detail',
  });

  return response.data;
};

export const updateEventAPI = async (eventId, payload) => {
  if (!eventId || !payload) {
    return {
      status: 'failed',
      message:
        'Id event atau data event tidak ditemukan, pastikan anda mengisi data dengan benar',
    };
  }

  let bodyPayload;
  let config = {};
  if (payload instanceof FormData) {
    bodyPayload = payload;
    if (!bodyPayload.has('action')) {
      bodyPayload.append('action', 'update_event');
    }

    if (!bodyPayload.has('event_id')) {
      bodyPayload.append('event_id', `${eventId}`);
    }

    // Overwrite Header Content-Type agar Axios/Browser otomatis menyusun Multipart Boundary
    config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };
  } else {
    bodyPayload = {
      event_id: eventId,
      action: 'update_event',
      ...payload,
    };
  }

  const response = await api.post('admin.php', bodyPayload, config);

  return response.data;
};

export const deleteEventAPI = async (eventId) => {
  if (!eventId)
    return {
      status: 'failed',
      message: 'Id event tidak ditemukan',
    };

  const response = await api.post('admin.php', {
    id: Number(eventId),
    action: 'delete_event',
  });

  return response.data;
};

// LANDING PAGE

export const getLandingContentAPI = async () => {
  const response = await api.post('admin.php', {
    action: 'get_landing_content',
  });

  return response.data;
};

export const getLandingSectionAPI = async (sectionKey) => {
  const response = await api.post('admin.php', {
    action: 'get_landing_section',
    section_key: sectionKey,
  });

  return response.data;
};

export const updateLandingPageAPI = async (payload) => {
  if (!payload) {
    return {
      status: 'failed',
      message: 'Data tidak ada, silakan coba lagi',
    };
  }

  const bodyPayload = {
    action: 'update_landing_section',
    ...payload,
  };

  const response = await api.post('admin.php', bodyPayload);

  return response.data;
};

// ATTENDANCE RECAP (ADMIN) — SEE docs/api-contract-admin-leader-attendance.md
export const getAttendanceRecapAPI = async ({
  page = 1,
  perPage = 10,
  search = '',
  month = 'all',
  year = 'all',
  zone = 'all',
} = {}) => {
  const bodyPayload = {
    action: 'get_attendance_recap',
    page,
    per_page: perPage,
    search,
    month,
    year,
  };

  // ZONE IS ADMIN-ONLY AND OMITTED FOR "all" (CONTRACT 9.1)
  if (zone && zone !== 'all') {
    bodyPayload.zone = zone;
  }

  const response = await api.post('admin.php', bodyPayload);

  return response.data;
};

export const getEventAttendanceDetailAPI = async ({
  eventId,
  page = 1,
  perPage = 10,
  search = '',
  status = 'all',
  zone = 'all',
} = {}) => {
  if (!eventId) {
    return {
      status: 'failed',
      message: 'Kegiatan tidak ditemukan.',
    };
  }

  const bodyPayload = {
    action: 'get_event_attendance_detail',
    event_id: Number(eventId),
    page,
    per_page: perPage,
    search,
    status,
  };

  if (zone && zone !== 'all') {
    bodyPayload.zone = zone;
  }

  const response = await api.post('admin.php', bodyPayload);

  return response.data;
};

export const getJamaahAttendanceHistoryAPI = async ({
  userId,
  page = 1,
  perPage = 10,
  search = '',
  month = 'all',
  status = 'all',
} = {}) => {
  if (!userId) {
    return {
      status: 'failed',
      message: 'Data jamaah tidak ditemukan.',
    };
  }

  const response = await api.post('admin.php', {
    action: 'get_jamaah_attendance_history',
    user_id: Number(userId),
    page,
    per_page: perPage,
    search,
    month,
    status,
  });

  return response.data;
};

// FINANCE (ADMIN) — READ-ONLY ACTIONS, SEE docs/finance-simak/admin-leader/documents/api-contract.md §7
// PURE JSON BODY ONLY: NO QUERY STRING, NO AUTHORIZATION HEADER, NO user_id
export const getAdminFinanceOverview = async ({
  zone = 'all',
  batch = 'all',
  recentLimit = 5,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'get_finance_overview',
      zone,
      batch,
      recentLimit,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mengambil ringkasan keuangan. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const getAdminJamaahPaymentSummary = async ({
  search = '',
  zone = 'all',
  batch = 'all',
  status = 'all',
  page = 1,
  perPage = 10,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'get_jamaah_payment_summary',
      search,
      zone,
      batch,
      status,
      page,
      perPage,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mengambil ringkasan pembayaran jamaah. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const getAdminJamaahPaymentDetail = async ({
  userId,
  transactionLimit = 20,
} = {}) => {
  if (!userId) {
    return {
      status: 'failed',
      message: 'Data jamaah tidak ditemukan.',
    };
  }

  try {
    const response = await api.post('admin.php', {
      action: 'get_jamaah_payment_detail',
      userId: Number(userId),
      transactionLimit,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mengambil detail pembayaran jamaah. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const getAdminOrganizationFinance = async ({
  search = '',
  type = 'all',
  zone = 'all',
  period = 'all',
  page = 1,
  perPage = 10,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'get_organization_finance',
      search,
      type,
      zone,
      period,
      page,
      perPage,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mengambil daftar keuangan organisasi. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const getAdminZoneFinanceSummary = async ({
  zone = 'all',
  period = 'all',
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'get_zone_finance_summary',
      zone,
      period,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mengambil ringkasan keuangan zona. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const getAdminFinanceTransactionHistory = async ({
  search = '',
  type = 'all',
  zone = 'all',
  status = 'all',
  startDate = 'all',
  endDate = 'all',
  page = 1,
  perPage = 10,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'get_finance_transaction_history',
      search,
      type,
      zone,
      status,
      startDate,
      endDate,
      page,
      perPage,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mengambil riwayat transaksi. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

// FINANCE (ADMIN) — ADMIN-ONLY READS & PHASE 2 MUTATIONS, SEE docs/finance-simak/admin_only/documents/api-contract.md §8–§11
// PURE JSON BODY ONLY: NO QUERY STRING, NO AUTHORIZATION HEADER, NO userId/leaderId/role
export const getAdminPaymentItems = async ({
  search = '',
  category = 'all',
  status = 'all',
  page = 1,
  perPage = 8,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'get_payment_items',
      search,
      category,
      status,
      page,
      perPage,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mengambil daftar item pembayaran. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const createAdminPaymentItem = async ({
  name,
  description,
  category,
  amount,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'create_payment_item',
      name,
      description,
      category,
      amount,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal membuat item pembayaran. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const updateAdminPaymentItem = async ({
  itemId,
  name,
  description,
  category,
  amount,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'update_payment_item',
      itemId,
      name,
      description,
      category,
      amount,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal memperbarui item pembayaran. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const setAdminPaymentItemActive = async ({
  itemId,
  isActive,
  note,
} = {}) => {
  try {
    const body = {
      action: 'set_payment_item_active',
      itemId,
      isActive,
    };

    if (note !== undefined) {
      body.note = note;
    }

    const response = await api.post('admin.php', body);

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mengubah status item pembayaran. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const getAdminHolyLandPaymentReport = async ({
  searchJamaah = '',
  searchItem = '',
  zone = 'all',
  status = 'all',
  startDate = 'all',
  endDate = 'all',
  page = 1,
  perPage = 8,
  obligationPage = 1,
  obligationPerPage = 10,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'get_holy_land_payment_report',
      searchJamaah,
      searchItem,
      zone,
      status,
      startDate,
      endDate,
      page,
      perPage,
      obligationPage,
      obligationPerPage,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mengambil laporan Tanah Suci Payment. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const getAdminFinanceAuditLogs = async ({
  search = '',
  zone = 'all',
  entityType = 'all',
  actionType = 'all',
  startDate = 'all',
  endDate = 'all',
  page = 1,
  perPage = 10,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'get_finance_audit_logs',
      search,
      zone,
      entityType,
      actionType,
      startDate,
      endDate,
      page,
      perPage,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mengambil log audit keuangan. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const recordAdminJamaahPayment = async ({
  obligationId,
  currency,
  amount,
  originalAmount,
  paidAt,
  method,
  notes,
  note,
} = {}) => {
  try {
    const body = {
      action: 'record_jamaah_payment',
      obligationId,
      currency,
      paidAt,
    };

    // IDR SENDS amount ONLY; SAR SENDS originalAmount ONLY (CONTRACT §10.1)
    if (currency === 'IDR') {
      body.amount = amount;
    }

    if (currency === 'SAR') {
      body.originalAmount = originalAmount;
    }

    if (method !== undefined) {
      body.method = method;
    }

    if (notes !== undefined) {
      body.notes = notes;
    }

    if (note !== undefined) {
      body.note = note;
    }

    const response = await api.post('admin.php', body);

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mencatat pembayaran jamaah. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const updateAdminJamaahPayment = async ({
  transactionId,
  amount,
  currency,
  originalAmount,
  paidAt,
  method,
  notes,
  note,
} = {}) => {
  try {
    const body = {
      action: 'update_jamaah_payment',
      transactionId,
      note,
    };

    if (amount !== undefined) {
      body.amount = amount;
    }

    if (currency !== undefined) {
      body.currency = currency;
    }

    if (originalAmount !== undefined) {
      body.originalAmount = originalAmount;
    }

    if (paidAt !== undefined) {
      body.paidAt = paidAt;
    }

    if (method !== undefined) {
      body.method = method;
    }

    if (notes !== undefined) {
      body.notes = notes;
    }

    const response = await api.post('admin.php', body);

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal memperbarui pembayaran jamaah. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const verifyAdminJamaahPayment = async ({
  transactionId,
  note,
} = {}) => {
  try {
    const body = {
      action: 'verify_jamaah_payment',
      transactionId,
    };

    if (note !== undefined) {
      body.note = note;
    }

    const response = await api.post('admin.php', body);

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal memverifikasi pembayaran jamaah. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const rejectAdminJamaahPayment = async ({
  transactionId,
  note,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'reject_jamaah_payment',
      transactionId,
      note,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal menolak pembayaran jamaah. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const overrideAdminObligationStatus = async ({
  obligationId,
  status,
  statusNote,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'override_obligation_status',
      obligationId,
      status,
      statusNote,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mengubah status kewajiban. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const recordAdminOrganizationTransaction = async ({
  zone,
  type,
  amount,
  description,
  party,
  relatedUserId,
  occurredAt,
  notes,
} = {}) => {
  try {
    const body = {
      action: 'record_organization_transaction',
      zone,
      type,
      amount,
      description,
      occurredAt,
    };

    if (party !== undefined) {
      body.party = party;
    }

    if (relatedUserId !== undefined) {
      body.relatedUserId = relatedUserId;
    }

    if (notes !== undefined) {
      body.notes = notes;
    }

    const response = await api.post('admin.php', body);

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mencatat transaksi keuangan organisasi. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const updateAdminOrganizationTransaction = async ({
  transactionId,
  zone,
  type,
  amount,
  description,
  party,
  relatedUserId,
  occurredAt,
  notes,
  note,
} = {}) => {
  try {
    const body = {
      action: 'update_organization_transaction',
      transactionId,
      note,
    };

    if (zone !== undefined) {
      body.zone = zone;
    }

    if (type !== undefined) {
      body.type = type;
    }

    if (amount !== undefined) {
      body.amount = amount;
    }

    if (description !== undefined) {
      body.description = description;
    }

    if (party !== undefined) {
      body.party = party;
    }

    if (relatedUserId !== undefined) {
      body.relatedUserId = relatedUserId;
    }

    if (occurredAt !== undefined) {
      body.occurredAt = occurredAt;
    }

    if (notes !== undefined) {
      body.notes = notes;
    }

    const response = await api.post('admin.php', body);

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal memperbarui transaksi keuangan organisasi. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const voidAdminOrganizationTransaction = async ({
  transactionId,
  note,
} = {}) => {
  try {
    const response = await api.post('admin.php', {
      action: 'void_organization_transaction',
      transactionId,
      note,
    });

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal membatalkan transaksi keuangan organisasi. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};
