import { useCallback, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { pokerService } from '../services/pokerService';
import { api, getApiError } from '../../../services/api';

function resolveWsUrl() {
  const envWs = import.meta.env.VITE_WS_URL;
  if (envWs) return envWs;
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
    return `${window.location.origin}/ws`;
  }
  return 'http://localhost:5008/ws';
}

export function usePoker({ token, user, onBalanceSync }) {
  const [tables, setTables] = useState([]);
  const [table, setTable] = useState(null);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const clientRef = useRef(null);

  const syncWalletFromServer = useCallback(async () => {
    try {
      const { data } = await api.get('/wallet');
      const bal = data?.data?.diamondBalance;
      if (bal != null) onBalanceSync?.(bal);
    } catch {
      // Non-fatal
    }
  }, [onBalanceSync]);

  const refreshLobby = useCallback(async () => {
    try {
      const [list, hist, st] = await Promise.all([
        pokerService.listTables(),
        pokerService.getHistory(),
        user?.id ? pokerService.getPlayerStats(user.id) : Promise.resolve(null),
      ]);
      setTables(list);
      setHistory(hist);
      if (st) setStats(st);
    } catch {
      // Non-fatal
    }
  }, [user?.id]);

  useEffect(() => {
    if (!token) return;
    refreshLobby();
  }, [token, refreshLobby]);

  useEffect(() => {
    if (!token || !table?.id) return undefined;
    const tableId = table.id;

    const client = new Client({
      webSocketFactory: () => new SockJS(resolveWsUrl()),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 4000,
      onConnect: () => {
        client.subscribe(`/topic/poker/${tableId}`, (msg) => {
          try {
            const payload = JSON.parse(msg.body);
            setTable((prev) => {
              if (!prev) return payload;
              const prevMe = prev.seats?.find((s) => s.userId === user?.id);
              const nextSeats = (payload.seats || []).map((s) => {
                if (s.userId === user?.id && (!s.holeCards || s.holeCards.length === 0) && prevMe?.holeCards?.length) {
                  return { ...s, holeCards: prevMe.holeCards };
                }
                return s;
              });
              return { ...payload, seats: nextSeats };
            });
          } catch {
            // Ignore malformed frame
          }
        });
        client.subscribe('/user/queue/poker', (msg) => {
          try {
            setTable(JSON.parse(msg.body));
          } catch {
            // Ignore
          }
        });
      },
    });

    client.activate();
    clientRef.current = client;

    const poll = setInterval(() => {
      pokerService.getTable(tableId).then(setTable).catch(() => {});
    }, 2000);

    return () => {
      clearInterval(poll);
      client.deactivate();
      clientRef.current = null;
    };
  }, [token, table?.id, user?.id]);

  const runAction = useCallback(async (fn, shouldSyncWallet = false) => {
    setBusy(true);
    setError('');
    try {
      const res = await fn();
      if (res?.id) setTable(res);
      if (shouldSyncWallet) await syncWalletFromServer();
      return res;
    } catch (err) {
      setError(getApiError(err, 'Poker action failed.'));
      return null;
    } finally {
      setBusy(false);
    }
  }, [syncWalletFromServer]);

  return {
    tables,
    table,
    history,
    stats,
    busy,
    error,
    refreshLobby,
    quickPlay: (buyIn) => runAction(() => pokerService.quickPlay(buyIn), true),
    practiceWithBots: (botCount, difficulty, buyIn) =>
      runAction(() => pokerService.practiceWithBots(botCount, difficulty, buyIn), true),
    createTable: (payload) => runAction(() => pokerService.createTable(payload), true),
    joinTable: (code, buyIn) => runAction(() => pokerService.joinTable(code, buyIn), true),
    leaveTable: async () => {
      if (!table?.id) return;
      await runAction(() => pokerService.leaveTable(table.id), true);
      setTable(null);
      refreshLobby();
    },
    rebuy: (amount) => table?.id && runAction(() => pokerService.rebuy(table.id, amount), true),
    matchmakeStart: () => table?.id && runAction(() => pokerService.matchmakeStart(table.id)),
    startHand: () => table?.id && runAction(() => pokerService.startHand(table.id)),
    act: (action, amount = null) => table?.id && runAction(() => pokerService.action(table.id, action, amount)),
  };
}
