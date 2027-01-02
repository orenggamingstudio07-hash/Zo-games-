import { useCallback, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { threePattiService } from '../services/threePattiService';
import { getApiError } from '../../../services/api';

function resolveWsUrl() {
  const envWs = import.meta.env.VITE_WS_URL;
  if (envWs) return envWs;
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
    return `${window.location.origin}/ws`;
  }
  return 'http://localhost:5008/ws';
}

export function useThreePatti({ token, user, onBalanceSync }) {
  const [tables, setTables] = useState([]);
  const [table, setTable] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const clientRef = useRef(null);

  const applyTableUpdate = useCallback(
    (next) => {
      if (!next) return;
      setTable(next);
      const mySeat = next.seats?.find((s) => s.userId === user?.id);
      if (mySeat?.balance != null) {
        onBalanceSync?.(mySeat.balance);
      }
    },
    [user?.id, onBalanceSync]
  );

  const refreshLobby = useCallback(async () => {
    try {
      const [list, hist] = await Promise.all([
        threePattiService.listTables(),
        threePattiService.getHistory(),
      ]);
      setTables(list);
      setHistory(hist);
    } catch {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    refreshLobby();
  }, [token, refreshLobby]);

  // Real-time STOMP WebSocket subscription for active table
  useEffect(() => {
    if (!token || !table?.id) return undefined;
    const tableId = table.id;

    const client = new Client({
      webSocketFactory: () => new SockJS(resolveWsUrl()),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 4000,
      onConnect: () => {
        client.subscribe(`/topic/three-patti/${tableId}`, (msg) => {
          try {
            const payload = JSON.parse(msg.body);
            // Ignore public update if we have a private queue update with our seen cards
            setTable((prev) => {
              if (!prev) return payload;
              const prevMe = prev.seats?.find((s) => s.userId === user?.id);
              const nextSeats = (payload.seats || []).map((s) => {
                if (s.userId === user?.id && s.seen && (!s.cards || s.cards.length === 0) && prevMe?.cards?.length) {
                  return { ...s, cards: prevMe.cards };
                }
                return s;
              });
              return { ...payload, seats: nextSeats };
            });
          } catch {
            // Ignore malformed frame
          }
        });
        client.subscribe('/user/queue/three-patti', (msg) => {
          try {
            applyTableUpdate(JSON.parse(msg.body));
          } catch {
            // Ignore malformed frame
          }
        });
      },
    });

    client.activate();
    clientRef.current = client;

    // Lightweight sync fallback every 2s so bot turns stay responsive
    const poll = setInterval(() => {
      threePattiService.getTable(tableId).then(applyTableUpdate).catch(() => {});
    }, 2000);

    return () => {
      clearInterval(poll);
      client.deactivate();
      clientRef.current = null;
    };
  }, [token, table?.id, user?.id, applyTableUpdate]);

  const runAction = useCallback(
    async (fn) => {
      setBusy(true);
      setError('');
      try {
        const res = await fn();
        if (res?.id) applyTableUpdate(res);
        return res;
      } catch (err) {
        setError(getApiError(err, 'Action failed.'));
        return null;
      } finally {
        setBusy(false);
      }
    },
    [applyTableUpdate]
  );

  return {
    tables,
    table,
    history,
    loading,
    setLoading,
    busy,
    error,
    setError,
    refreshLobby,
    quickPlay: () => runAction(() => threePattiService.quickPlay()),
    practiceWithBots: (botCount, difficulty) =>
      runAction(() => threePattiService.practiceWithBots(botCount, difficulty)),
    createTable: (payload) => runAction(() => threePattiService.createTable(payload)),
    joinTable: (code) => runAction(() => threePattiService.joinTable(code)),
    leaveTable: async () => {
      if (!table?.id) return;
      await runAction(() => threePattiService.leaveTable(table.id));
      setTable(null);
      refreshLobby();
    },
    startRound: () => table?.id && runAction(() => threePattiService.startRound(table.id)),
    matchmakeStart: () => table?.id && runAction(() => threePattiService.matchmakeStart(table.id)),
    seeCards: () => table?.id && runAction(() => threePattiService.seeCards(table.id)),
    bet: (raise = false, allIn = false) =>
      table?.id && runAction(() => threePattiService.bet(table.id, raise, allIn)),
    pack: () => table?.id && runAction(() => threePattiService.pack(table.id)),
    requestSideShow: () => table?.id && runAction(() => threePattiService.requestSideShow(table.id)),
    respondSideShow: (accept) =>
      table?.id && runAction(() => threePattiService.respondSideShow(table.id, accept)),
    show: () => table?.id && runAction(() => threePattiService.show(table.id)),
  };
}
