import { api } from '../../../services/api';

export const pokerService = {
  listTables: () => api.get('/poker/tables').then((r) => r.data?.data || []),
  createTable: (payload) => api.post('/poker/tables', payload).then((r) => r.data?.data),
  quickPlay: (buyIn) => api.post('/poker/quick-play', buyIn ? { buyIn } : {}).then((r) => r.data?.data),
  practiceWithBots: (botCount = 5, difficulty = 'MEDIUM', buyIn) =>
    api.post('/poker/practice', { botCount, difficulty, buyIn }).then((r) => r.data?.data),
  getTable: (tableId) => api.get(`/poker/tables/${tableId}`).then((r) => r.data?.data),
  joinTable: (tableIdOrCode, buyIn) =>
    api.post(`/poker/tables/${tableIdOrCode}/join`, buyIn ? { buyIn } : {}).then((r) => r.data?.data),
  leaveTable: (tableId) => api.post(`/poker/tables/${tableId}/leave`).then((r) => r.data?.data),
  rebuy: (tableId, amount) => api.post(`/poker/tables/${tableId}/rebuy`, { amount }).then((r) => r.data?.data),
  matchmakeStart: (tableId) => api.post(`/poker/tables/${tableId}/matchmake-start`).then((r) => r.data?.data),
  startHand: (gameId) => api.post(`/poker/game/${gameId}/start`).then((r) => r.data?.data),
  action: (gameId, action, amount = null) =>
    api.post(`/poker/game/${gameId}/action`, { action, amount }).then((r) => r.data?.data),
  getHistory: () => api.get('/poker/history').then((r) => r.data?.data || []),
  getPlayerStats: (playerId) => api.get(`/poker/player/${playerId}/statistics`).then((r) => r.data?.data),
};
