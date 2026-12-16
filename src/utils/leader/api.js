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

export const getLeaderUsersData = async (leaderId, zone) => {
  try {
    const response = await api.post('leader.php', {
      action: 'get_users_list',
      leader_id: leaderId,
      zone: zone,
    });

    if (!response.data) {
      throw new Error('Data jamaah tidak ditemukan');
    }

    return response.data;
  } catch (error) {
    console.error('Error fetching leader users data:', error);
    throw error;
  }
};

export const getLeaderUserDetail = async (userId, leaderId, zone) => {
  if (!userId) return null;

  try {
    const response = await api.post('leader.php', {
      action: 'get_user_detail',
      user_id: userId,
      leader_id: leaderId,
      zone: zone,
    });

    return response.data?.data || null;
  } catch (error) {
    console.error('Failed to get jamaah profile:', error);
    throw new Error('Gagal mengambil data profil jamaah', { cause: error });
  }
};

export const leaderCreateBasicAccount = async (formData, leaderId, zone) => {
  if (!formData) return null;
  try {
    const payload = {
      action: 'create_user',
      leader_id: leaderId,
      zone: zone,
      ...formData,
    };

    const response = await api.post('leader.php', payload);
    if (
      response.data?.status === 'failed' ||
      response.data?.status === 'error'
    ) {
      throw new Error(response.data?.message || 'Gagal membuat akun baru');
    }

    return response.data;
  } catch (error) {
    const errorMessage =
      error.response?.data?.message ||
      error.message ||
      'Gagal membuat akun baru';

    console.error('Error creating user account:', errorMessage);

    throw new Error(errorMessage, {
      cause: error,
    });
  }
};

// update on create user account
export const leaderUpdateProfile = async (userId, payload, leaderId, zone) => {
  if (!userId || !payload) return null;
  try {
    const bodyPayload = {
      user_id: String(userId),
      action: 'update_user_profile',
      leader_id: leaderId,
      zone: zone,
      ...payload,
    };

    const response = await api.post('leader.php', bodyPayload);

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

export const leaderUpdateDocuments = async (
  userId,
  payload,
  leaderId,
  zone,
) => {
  if (!userId || !payload) return null;
  try {
    const bodyPayload = {
      user_id: userId,
      action: 'update_document',
      leader_id: leaderId,
      zone: zone,
      isCompleted: 1,
      ...payload,
    };

    const response = await api.post('leader.php', bodyPayload);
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

// edit user
export const leaderUpdateUserProfile = async (
  userId,
  formData,
  leaderId,
  zone,
) => {
  if (!userId || !formData) return null;

  try {
    const bodyPayload = {
      action: 'edit_user',
      user_id: userId,
      leader_id: leaderId,
      zone_leader: zone,
      ...formData,
    };

    const response = await api.post('leader.php', bodyPayload);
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

export const leaderDeleteUserData = async (userId, leaderId, zone) => {
  if (!userId || !leaderId) {
    return null;
  }

  try {
    const payload = {
      action: 'delete_user',
      user_id: userId,
      leader_id: leaderId,
      zone: zone,
    };
    const response = await api.post('leader.php', payload);
    if (
      response.data?.status === 'failed' ||
      response.data?.status === 'error'
    ) {
      throw new Error(response.data?.message || 'Gagal menghapus data jamaah');
    }

    return response.data;
  } catch (error) {
    console.error('Error deleting users data:', error);
    throw error;
  }
};

// EVENT CRUD
export const leaderCreateEventAPI = async (payload, leaderId, zone) => {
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

      if (!finalPayload.has('leader_id') && leaderId) {
        finalPayload.append('leader_id', leaderId);
      }

      const categoryValue = finalPayload.get('category')?.toLowerCase();
      const currentZone = finalPayload.get('zone');

      if (categoryValue === 'leader' && !currentZone && zone) {
        finalPayload.set('zone', zone);
      } else if (!finalPayload.has('zone') && zone) {
        finalPayload.append('zone', zone);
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
        leader_id: leaderId,
        zone: zone,
        ...payload,
      };
    }

    const response = await api.post('leader.php', finalPayload, config);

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

export const leaderGetEventsAPI = async (leaderId, zone) => {
  const response = await api.post('leader.php', {
    action: 'get_events',
    leader_id: leaderId,
    zone: zone,
  });

  return response.data;
};

export const leaderGetEventDetailAPI = async (eventId, leaderId, zone) => {
  if (!eventId)
    return {
      status: 'failed',
      message: 'Id event tidak ditemukan',
    };

  const response = await api.post('leader.php', {
    id: Number(eventId),
    action: 'get_event_detail',
    leader_id: leaderId,
    zone: zone,
  });

  return response.data;
};

export const leaderUpdateEventAPI = async (
  eventId,
  payload,
  leaderId,
  zone,
) => {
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

    if (!bodyPayload.has('leader_id') && leaderId) {
      bodyPayload.append('leader_id', leaderId);
    }

    if (!bodyPayload.has('zone') && zone) {
      bodyPayload.append('zone', zone);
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
      leader_id: leaderId,
      zone: zone,
      ...payload,
    };
  }

  const response = await api.post('leader.php', bodyPayload, config);

  return response.data;
};

export const leaderDeleteEventAPI = async (eventId, leaderId, zone) => {
  if (!eventId)
    return {
      status: 'failed',
      message: 'Id event tidak ditemukan',
    };

  const response = await api.post('leader.php', {
    id: Number(eventId),
    action: 'delete_event',
    leader_id: leaderId,
    zone: zone,
  });

  return response.data;
};

// ATTENDANCE RECAP (LEADER) — SEE docs/api-contract-admin-leader-attendance.md
// LEADER NEVER SENDS `zone`: THE BACKEND DERIVES IT FROM THE SESSION (CONTRACT 3.2)
export const getAttendanceRecapAPI = async ({
  page = 1,
  perPage = 10,
  search = '',
  month = 'all',
  year = 'all',
} = {}) => {
  const response = await api.post('leader.php', {
    action: 'get_attendance_recap',
    page,
    per_page: perPage,
    search,
    month,
    year,
  });

  return response.data;
};

export const getEventAttendanceDetailAPI = async ({
  eventId,
  page = 1,
  perPage = 10,
  search = '',
  status = 'all',
} = {}) => {
  if (!eventId) {
    return {
      status: 'failed',
      message: 'Kegiatan tidak ditemukan.',
    };
  }

  const response = await api.post('leader.php', {
    action: 'get_event_attendance_detail',
    event_id: Number(eventId),
    page,
    per_page: perPage,
    search,
    status,
  });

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

  const response = await api.post('leader.php', {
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

// FINANCE (LEADER) — READ-ONLY ACTIONS, SEE docs/finance-simak/admin-leader/documents/api-contract.md §7
// PURE JSON BODY ONLY: NO QUERY STRING, NO AUTHORIZATION HEADER, NO user_id
// THE BACKEND RESOLVES THE LEADER ZONE FROM THE SESSION; BODY zone/batch NEVER WIDEN IT
export const getLeaderFinanceOverview = async ({
  zone = 'all',
  batch = 'all',
  recentLimit = 5,
} = {}) => {
  try {
    const response = await api.post('leader.php', {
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

export const getLeaderJamaahPaymentSummary = async ({
  search = '',
  zone = 'all',
  batch = 'all',
  status = 'all',
  page = 1,
  perPage = 10,
} = {}) => {
  try {
    const response = await api.post('leader.php', {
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

export const getLeaderJamaahPaymentDetail = async ({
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
    const response = await api.post('leader.php', {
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

export const getLeaderOrganizationFinance = async ({
  search = '',
  type = 'all',
  zone = 'all',
  period = 'all',
  page = 1,
  perPage = 10,
} = {}) => {
  try {
    const response = await api.post('leader.php', {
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

export const getLeaderZoneFinanceSummary = async ({
  zone = 'all',
  period = 'all',
} = {}) => {
  try {
    const response = await api.post('leader.php', {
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

export const getLeaderFinanceTransactionHistory = async ({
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
    const response = await api.post('leader.php', {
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

// FINANCE (LEADER) — SHARED READS & PHASE 2 MUTATIONS, SEE docs/finance-simak/admin_only/documents/api-contract.md §10–§11
// PURE JSON BODY ONLY: NO QUERY STRING, NO AUTHORIZATION HEADER, NO userId/leaderId/role
// THE BACKEND RESOLVES THE LEADER ZONE FROM THE SESSION; BODY zone NEVER WIDENS IT
export const getLeaderFinanceAuditLogs = async ({
  search = '',
  entityType = 'all',
  actionType = 'all',
  startDate = 'all',
  endDate = 'all',
  page = 1,
  perPage = 10,
} = {}) => {
  try {
    const response = await api.post('leader.php', {
      action: 'get_finance_audit_logs',
      search,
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

export const recordLeaderJamaahPayment = async ({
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

    const response = await api.post('leader.php', body);

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mencatat pembayaran jamaah. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const updateLeaderJamaahPayment = async ({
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

    const response = await api.post('leader.php', body);

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal memperbarui pembayaran jamaah. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const verifyLeaderJamaahPayment = async ({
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

    const response = await api.post('leader.php', body);

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal memverifikasi pembayaran jamaah. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const rejectLeaderJamaahPayment = async ({
  transactionId,
  note,
} = {}) => {
  try {
    const response = await api.post('leader.php', {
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

export const overrideLeaderObligationStatus = async ({
  obligationId,
  status,
  statusNote,
} = {}) => {
  try {
    const response = await api.post('leader.php', {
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

export const recordLeaderOrganizationTransaction = async ({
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

    const response = await api.post('leader.php', body);

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal mencatat transaksi keuangan organisasi. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const updateLeaderOrganizationTransaction = async ({
  transactionId,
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

    const response = await api.post('leader.php', body);

    return response.data;
  } catch (error) {
    const serverMessage =
      error.response?.data?.message ||
      'Gagal memperbarui transaksi keuangan organisasi. Silakan coba lagi.';

    throw new Error(serverMessage, { cause: error });
  }
};

export const voidLeaderOrganizationTransaction = async ({
  transactionId,
  note,
} = {}) => {
  try {
    const response = await api.post('leader.php', {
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
