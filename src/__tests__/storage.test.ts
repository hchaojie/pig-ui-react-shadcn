import { beforeEach, describe, expect, it } from 'vitest';
import { Cookie, Local, Session, STORAGE_KEYS, withStoragePrefix } from '@/utils/storage';

describe('Tri-layer storage contract', () => {
  beforeEach(() => {
    Local.clear();
    Session.clear();
  });

  it('prefixes Local and Session keys with appName + appVersion', () => {
    Local.set('demoKey', { a: 1 });
    const rawKey = withStoragePrefix('demoKey');
    expect(rawKey).toMatch(/^pig-ui-react-shadcn1\.0\.0:demoKey$/);
    expect(window.localStorage.getItem(rawKey)).toBe(JSON.stringify({ a: 1 }));
    expect(Local.get('demoKey')).toEqual({ a: 1 });
  });

  it('dual-writes token, refresh_token, deptId to unprefixed Cookie and prefers Cookie on read', () => {
    Session.set(STORAGE_KEYS.TOKEN, 'tok-123');
    Session.set(STORAGE_KEYS.REFRESH_TOKEN, 'ref-456');
    Session.set(STORAGE_KEYS.DEPT_ID, '10');

    expect(Cookie.get('token')).toBe('tok-123');
    expect(Cookie.get('refresh_token')).toBe('ref-456');
    expect(Cookie.get('deptId')).toBe('10');

    Cookie.set('token', 'tok-cookie-override');
    expect(Session.getToken()).toBe('tok-cookie-override');

    Session.clear();
    expect(Cookie.get('token')).toBeUndefined();
    expect(Session.getToken()).toBe('');
  });
});
