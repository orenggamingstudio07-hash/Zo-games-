import { api } from '../../../services/api';

export const threePattiService = {
  listTables: () => api.get('/three-patti/tables').then((r) => r.data?.data || []),
  quickPlay: () => api.post('/three-patti/quick-play').then((r) => r.data?.data),
  practiceWithBots: (botCount = 3, difficulty = 'MEDIUM') =>
    api.post('/three-patti/practice', { botCount, difficulty }).then((r) => r.data?.data),
  createTable: (payload) => api.post('/three-patti/tables', payload).then((r) => r.data?.data),
  getTable: (tableId) => api.get(`/three-patti/tables/${tableId}`).then((r) => r.data?.data),
  joinTable: (tableIdOrCode) => api.post(`/three-patti/tables/${tableIdOrCode}/join`).then((r) => r.data?.data),
  leaveTable: (tableId) => api.post(`/three-patti/tables/${tableId}/leave`).then((r) => r.data?.data),
  startRound: (tableId) => api.post(`/three-patti/tables/${tableId}/start`).then((r) => r.data?.data),
  matchmakeStart: (tableId) => api.post(`/three-patti/tables/${tableId}/matchmake-start`).then((r) => r.data?.data),
  seeCards: (tableId) => api.post(`/three-patti/tables/${tableId}/see`).then((r) => r.data?.data),
  bet: (tableId, raise = false, allIn = false) =>
    api.post(`/three-patti/tables/${tableId}/bet`, { raise, allIn }).then((r) => r.data?.data),
  pack: (tableId) => api.post(`/three-patti/tables/${tableId}/pack`).then((r) => r.data?.data),
  requestSideShow: (tableId) => api.post(`/three-patti/tables/${tableId}/side-show`).then((r) => r.data?.data),
  respondSideShow: (tableId, accept) =>
    api.post(`/three-patti/tables/${tableId}/side-show/respond`, { accept }).then((r) => r.data?.data),
  show: (tableId) => api.post(`/three-patti/tables/${tableId}/show`).then((r) => r.data?.data),
  getHistory: () => api.get('/three-patti/history').then((r) => r.data?.data || []),
};
