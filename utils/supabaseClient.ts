import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isMock = !SUPABASE_URL || !SUPABASE_ANON_KEY || SUPABASE_URL === 'MOCK' || SUPABASE_ANON_KEY === 'MOCK';

// Mock storage database using localStorage
class MockSupabaseClient {
  constructor() {
    if (typeof window !== 'undefined') {
      console.warn("⚠️ Supabase credentials missing. Project Oasis is running in mock offline mode (localStorage fallback).");
      // Pre-initialize mock data if empty
      this.initMockData();
      
      // Listen to storage events to simulate real-time sync across tabs
      window.addEventListener('storage', (e) => {
        if (e.key && e.key.startsWith('oasis_')) {
          this.triggerChannelUpdate(e.key.replace('oasis_', ''), 'UPDATE', JSON.parse(e.newValue || '[]'));
        }
      });
    }
  }

  private initMockData() {
    if (!localStorage.getItem('oasis_users')) {
      localStorage.setItem('oasis_users', JSON.stringify([
        { id: 'u1', username: 'Commuter_Oakville_407', created_at: new Date().toISOString() },
        { id: 'u2', username: 'Rider_Markham_407', created_at: new Date().toISOString() },
        { id: 'u3', username: 'Carpooler_Burlington_407', created_at: new Date().toISOString() },
      ]));
    }
    if (!localStorage.getItem('oasis_billing_reports')) {
      localStorage.setItem('oasis_billing_reports', JSON.stringify([
        {
          id: 'b1',
          user_id: 'u1',
          username: 'Commuter_Oakville_407',
          toll_amount: 45.50,
          camera_fee: 4.20,
          riding: 'Oakville',
          mpp_name: 'Stephen Crawford',
          created_at: new Date(Date.now() - 3600000 * 2).toISOString()
        },
        {
          id: 'b2',
          user_id: 'u2',
          username: 'Rider_Markham_407',
          toll_amount: 82.10,
          camera_fee: 0.00,
          riding: 'Markham-Unionville',
          mpp_name: 'Billy Pang',
          created_at: new Date(Date.now() - 3600000 * 5).toISOString()
        },
        {
          id: 'b3',
          user_id: 'u3',
          username: 'Carpooler_Burlington_407',
          toll_amount: 31.25,
          camera_fee: 4.20,
          riding: 'Burlington',
          mpp_name: 'Natalie Pierre',
          created_at: new Date(Date.now() - 3600000 * 12).toISOString()
        }
      ]));
    }
    if (!localStorage.getItem('oasis_planned_legs')) {
      localStorage.setItem('oasis_planned_legs', JSON.stringify([
        { id: 'p1', user_id: 'u1', start_hub_id: 1, end_hub_id: 4, departure_time: '08:00', days_of_week: [1, 2, 3, 4, 5], created_at: new Date().toISOString() },
        { id: 'p2', user_id: 'u2', start_hub_id: 4, end_hub_id: 1, departure_time: '17:00', days_of_week: [1, 2, 3, 4, 5], created_at: new Date().toISOString() }
      ]));
    }
    if (!localStorage.getItem('oasis_live_beacons')) {
      localStorage.setItem('oasis_live_beacons', JSON.stringify([
        {
          id: 'beacon-1',
          user_id: 'u1',
          username: 'Commuter_Oakville_407',
          hub_id: 1, // Oakville
          type: 'driver',
          destination_hub_id: 4, // Markham
          expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
          status: 'ACTIVE',
          created_at: new Date().toISOString()
        },
        {
          id: 'beacon-2',
          user_id: 'u3',
          username: 'Carpooler_Burlington_407',
          hub_id: 2, // Burlington
          type: 'passenger',
          destination_hub_id: 1, // Oakville
          expires_at: new Date(Date.now() + 20 * 60 * 1000).toISOString(),
          status: 'ACTIVE',
          created_at: new Date().toISOString()
        }
      ]));
    }
  }

  private getData(table: string): any[] {
    if (typeof window === 'undefined') return [];
    this.cleanExpiredBeacons();
    const data = localStorage.getItem(`oasis_${table}`);
    return data ? JSON.parse(data) : [];
  }

  private saveData(table: string, data: any[]) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`oasis_${table}`, JSON.stringify(data));
    this.triggerChannelUpdate(table, 'UPDATE', data);
  }

  private cleanExpiredBeacons() {
    if (typeof window === 'undefined') return;
    const beaconsStr = localStorage.getItem('oasis_live_beacons');
    if (!beaconsStr) return;
    let beacons = JSON.parse(beaconsStr);
    let changed = false;
    beacons = beacons.map((b: any) => {
      if (b.status === 'ACTIVE' && new Date(b.expires_at).getTime() < Date.now()) {
        b.status = 'EXPIRED';
        changed = true;
      }
      return b;
    });
    if (changed) {
      localStorage.setItem('oasis_live_beacons', JSON.stringify(beacons));
    }
  }

  private triggerChannelUpdate(table: string, event: string, data: any) {
    if (typeof window !== 'undefined') {
      const eventName = `oasis_realtime_${table}`;
      const ev = new CustomEvent(eventName, { detail: { event, table, data } });
      window.dispatchEvent(ev);
    }
  }

  from(table: string) {
    const client = this;
    return {
      select: (columns: string = '*') => {
        const data = client.getData(table);
        return {
          eq: (col: string, val: any) => {
            const filtered = data.filter((row: any) => row[col] === val);
            return Promise.resolve({ data: filtered, error: null });
          },
          order: (col: string, { ascending = true } = {}) => {
            const sorted = [...data].sort((a: any, b: any) => {
              if (a[col] < b[col]) return ascending ? -1 : 1;
              if (a[col] > b[col]) return ascending ? 1 : -1;
              return 0;
            });
            return Promise.resolve({ data: sorted, error: null });
          },
          then: (resolve: any) => resolve({ data, error: null })
        };
      },
      insert: (rows: any[]) => {
        const data = client.getData(table);
        const newRows = rows.map(r => ({
          id: 'row_' + Math.random().toString(36).substring(2, 11),
          created_at: new Date().toISOString(),
          ...r
        }));
        client.saveData(table, [...data, ...newRows]);
        return Promise.resolve({ data: newRows, error: null });
      },
      update: (values: any) => {
        return {
          eq: (col: string, val: any) => {
            let data = client.getData(table);
            data = data.map((row: any) => {
              if (row[col] === val) {
                return { ...row, ...values };
              }
              return row;
            });
            client.saveData(table, data);
            return Promise.resolve({ data: null, error: null });
          }
        };
      },
      delete: () => {
        return {
          eq: (col: string, val: any) => {
            let data = client.getData(table);
            const filtered = data.filter((row: any) => row[col] !== val);
            client.saveData(table, filtered);
            return Promise.resolve({ data: null, error: null });
          }
        };
      }
    };
  }

  channel(channelName: string) {
    const client = this;
    const table = channelName.split(':')[1] || channelName;
    return {
      on: (event: string, filter: any, callback: (payload: any) => void) => {
        if (typeof window !== 'undefined') {
          const handler = (e: Event) => {
            const detail = (e as CustomEvent).detail;
            callback({
              eventType: 'INSERT',
              new: detail.data[detail.data.length - 1] || {},
              errors: null
            });
          };
          const eventName = `oasis_realtime_${table}`;
          window.addEventListener(eventName, handler);
        }
        return {
          subscribe: () => {
            console.log(`📡 Mock subscribed to realtime channel for ${table}`);
            return {
              unsubscribe: () => {
                console.log(`🔌 Mock unsubscribed from ${table}`);
              }
            };
          }
        };
      },
      subscribe: () => {
        console.log(`📡 Mock subscribed to channel: ${channelName}`);
        return {
          unsubscribe: () => {}
        };
      }
    };
  }
}

export const supabase = isMock
  ? (new MockSupabaseClient() as any)
  : createClient(SUPABASE_URL!, SUPABASE_ANON_KEY!);
