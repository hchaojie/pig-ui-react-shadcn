import { useUserInfoStore } from '@/stores/userInfo';

export function hasAuth(code: string): boolean {
  const perms = useUserInfoStore.getState().userInfos.authBtnList;
  return perms.includes(code);
}

export function hasAnyAuth(codes: string[]): boolean {
  if (codes.length === 0) return false;
  const perms = useUserInfoStore.getState().userInfos.authBtnList;
  return codes.some((code) => perms.includes(code));
}

export function hasAllAuth(codes: string[]): boolean {
  if (codes.length === 0) return false;
  const perms = useUserInfoStore.getState().userInfos.authBtnList;
  return codes.every((code) => perms.includes(code));
}

export function useAuth() {
  const authBtnList = useUserInfoStore((s) => s.userInfos.authBtnList);
  return {
    authBtnList,
    hasAuth: (code: string) => authBtnList.includes(code),
    hasAnyAuth: (codes: string[]) => codes.length > 0 && codes.some((c) => authBtnList.includes(c)),
    hasAllAuth: (codes: string[]) => codes.length > 0 && codes.every((c) => authBtnList.includes(c)),
  };
}
