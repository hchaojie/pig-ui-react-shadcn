import { create } from 'zustand';
import {
  getUserInfo,
  login as loginApi,
  loginByMobile as loginByMobileApi,
  loginBySocial as loginBySocialApi,
  logout as logoutApi,
  refreshTokenApi,
  type PasswordLoginParams,
  type SocialLoginEnum,
} from '@/api/login';
import { Cookie, Local, Session, STORAGE_KEYS } from '@/utils/storage';

export interface UserInfos {
  user?: Record<string, any>;
  userName: string;
  photo: string;
  time: number;
  roles: string[];
  authBtnList: string[];
  deptId: string;
  deptName: string;
  deptList: any[];
}

const EMPTY_USER_INFOS: UserInfos = {
  userName: '',
  photo: '',
  time: 0,
  roles: [],
  authBtnList: [],
  deptId: '',
  deptName: '',
  deptList: [],
};

interface UserInfoStore {
  userInfos: UserInfos;
  login: (data: PasswordLoginParams) => Promise<any>;
  loginByMobile: (data: { mobile: string; code: string }) => Promise<any>;
  loginBySocial: (state: SocialLoginEnum, code: string) => Promise<any>;
  refreshToken: () => Promise<any>;
  setUserInfos: () => Promise<UserInfos>;
  setDemoUser: () => void;
  updateDeptInfo: (deptId: string) => void;
  logout: () => Promise<void>;
}

export const useUserInfoStore = create<UserInfoStore>((set, get) => ({
  userInfos: { ...EMPTY_USER_INFOS },

  login: async (data) => {
    const res = await loginApi({ ...data, grant_type: 'password', scope: 'server' });
    Session.set(STORAGE_KEYS.TOKEN, res.access_token);
    Session.set(STORAGE_KEYS.REFRESH_TOKEN, res.refresh_token);
    return res;
  },

  loginByMobile: async ({ mobile, code }) => {
    const res = await loginByMobileApi(mobile, code);
    Session.set(STORAGE_KEYS.TOKEN, res.access_token);
    Session.set(STORAGE_KEYS.REFRESH_TOKEN, res.refresh_token);
    return res;
  },

  loginBySocial: async (state, code) => {
    const res = await loginBySocialApi(state, code);
    Session.set(STORAGE_KEYS.TOKEN, res.access_token);
    Session.set(STORAGE_KEYS.REFRESH_TOKEN, res.refresh_token);
    return res;
  },

  refreshToken: async () => {
    const currentRefreshToken = Session.get<string>(STORAGE_KEYS.REFRESH_TOKEN) || '';
    const res = await refreshTokenApi(currentRefreshToken);
    Session.set(STORAGE_KEYS.TOKEN, res.access_token);
    Session.set(STORAGE_KEYS.REFRESH_TOKEN, res.refresh_token);
    return res;
  },

  setUserInfos: async () => {
    const res = await getUserInfo();
    const { deptList = [], deptId = '', roleList = [], permissions = [], sysUser } = res.data ?? {};
    const nextUserInfos: UserInfos = {
      user: res.data,
      userName: sysUser?.username || res.data?.username || '',
      photo: sysUser?.avatar || res.data?.avatar || '',
      time: Date.now(),
      roles: roleList,
      authBtnList: permissions,
      deptId: String(deptId || ''),
      deptName: '',
      deptList,
    };
    set({ userInfos: nextUserInfos });
    get().updateDeptInfo(String(deptId || ''));
    return nextUserInfos;
  },

  setDemoUser: () => {
    set({
      userInfos: {
        userName: 'admin',
        photo: '',
        time: Date.now(),
        roles: ['ROLE_ADMIN'],
        authBtnList: [
          'sys_user_add',
          'sys_user_edit',
          'sys_user_del',
          'sys_user_export',
          'sys_menu_add',
          'sys_menu_edit',
          'sys_menu_del',
          'sys_role_add',
          'sys_role_edit',
          'sys_role_del',
          'sys_role_perm',
          'sys_dept_add',
          'sys_dept_edit',
          'sys_dept_del',
          'sys_dict_add',
          'sys_dict_edit',
          'sys_dict_del',
          'sys_log_del',
          'job_sys_job_add',
          'job_sys_job_edit',
          'job_sys_job_del',
          'gen_datasource_add',
          'gen_datasource_del',
          'gen_table_gen',
        ],
        deptId: '1',
        deptName: '研发中心',
        deptList: [{ id: '1', name: '研发中心' }],
      },
    });
  },

  updateDeptInfo: (deptId: string) => {
    set((state) => ({
      userInfos: { ...state.userInfos, deptId },
    }));
    if (deptId) {
      Session.set(STORAGE_KEYS.DEPT_ID, deptId);
      Local.set(STORAGE_KEYS.DEPT_ID, deptId);
      Cookie.set(STORAGE_KEYS.DEPT_ID, deptId);
    }
  },

  logout: async () => {
    try {
      if (Session.getToken() && Session.getToken() !== 'demo-access-token') {
        await logoutApi();
      }
    } catch {
      // ignore network error on logout
    } finally {
      Session.clear();
      set({ userInfos: { ...EMPTY_USER_INFOS } });
    }
  },
}));
