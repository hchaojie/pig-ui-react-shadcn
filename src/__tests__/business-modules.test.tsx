import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { useUserInfoStore } from '@/stores/userInfo';
import { Session, STORAGE_KEYS } from '@/utils/storage';
import DictManagementPage from '@/views/admin/dict';
import LogManagementPage from '@/views/admin/log';
import DeptManagementPage from '@/views/admin/system/dept';
import RoleManagementPage from '@/views/admin/system/role';
import DatasourcePage from '@/views/gen/datasource';
import GenTablePage from '@/views/gen/table';
import JobManagePage from '@/views/tools/job-manage';
import MessageCenterPage from '@/views/tools/message';

describe('Phase 5 full business module suite', () => {
  beforeEach(() => {
    Session.set(STORAGE_KEYS.TOKEN, 'demo-access-token');
    useUserInfoStore.getState().setDemoUser();
  });

  it('renders RoleManagementPage and opens permission tree dialog', () => {
    render(
      <MemoryRouter>
        <RoleManagementPage />
      </MemoryRouter>
    );
    expect(screen.getByText('超级管理员')).toBeInTheDocument();
    const permButtons = screen.getAllByText('权限');
    fireEvent.click(permButtons[0]);
    expect(screen.getByText(/分配菜单权限/)).toBeInTheDocument();
  });

  it('renders Dept, Dict, Log, Job, Message, Datasource and GenTable modules cleanly', () => {
    const pages = [
      { name: 'dept', el: <DeptManagementPage />, expected: '研发中心' },
      { name: 'dict', el: <DictManagementPage />, expected: '用户锁定状态' },
      { name: 'log', el: <LogManagementPage />, expected: '新增用户' },
      { name: 'job', el: <JobManagePage />, expected: '每日审计日志归档' },
      { name: 'message', el: <MessageCenterPage />, expected: '消息与公告中心' },
      { name: 'ds', el: <DatasourcePage />, expected: 'pig_master' },
      { name: 'gen', el: <GenTablePage />, expected: 'sys_user' },
    ];

    for (const p of pages) {
      const { unmount } = render(<MemoryRouter>{p.el}</MemoryRouter>);
      expect(screen.getByText(p.expected)).toBeInTheDocument();
      unmount();
    }
  });
});
