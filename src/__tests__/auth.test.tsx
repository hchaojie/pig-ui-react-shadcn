import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthGuard } from '@/components/business/AuthGuard';
import { useUserInfoStore } from '@/stores/userInfo';

describe('RBAC AuthGuard', () => {
  beforeEach(() => {
    useUserInfoStore.setState({
      userInfos: {
        userName: 'tester',
        photo: '',
        time: 0,
        roles: ['ROLE_TEST'],
        authBtnList: ['sys_user_add', 'sys_user_edit'],
        deptId: '1',
        deptName: '',
        deptList: [],
      },
    });
  });

  it('renders children only when permission matches single, any, or all modes', () => {
    render(
      <div>
        <AuthGuard value="sys_user_add">
          <span>CAN_ADD</span>
        </AuthGuard>
        <AuthGuard value="sys_user_del" fallback={<span>NO_DEL</span>}>
          <span>CAN_DEL</span>
        </AuthGuard>
        <AuthGuard value={['sys_user_add', 'sys_user_edit']} mode="all">
          <span>CAN_BOTH</span>
        </AuthGuard>
      </div>
    );

    expect(screen.getByText('CAN_ADD')).toBeInTheDocument();
    expect(screen.queryByText('CAN_DEL')).not.toBeInTheDocument();
    expect(screen.getByText('NO_DEL')).toBeInTheDocument();
    expect(screen.getByText('CAN_BOTH')).toBeInTheDocument();
  });
});
