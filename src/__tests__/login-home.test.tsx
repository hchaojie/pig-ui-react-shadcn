import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import LoginPage from '@/views/login';
import { Session } from '@/utils/storage';

describe('LoginPage flows', () => {
  it('renders DingTalk/WeCom social login, password form, register switch and demo login without SMS/Gitee', () => {
    Session.clear();
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('button', { name: '钉钉' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '企业微信' })).toBeInTheDocument();
    expect(screen.queryByText('短信登录')).not.toBeInTheDocument();
    expect(screen.queryByText('Gitee')).not.toBeInTheDocument();
    expect(screen.queryByText(/pig4cloud\.com/)).not.toBeInTheDocument();

    // Switch to register view via bottom footer link and switch back
    fireEvent.click(screen.getByText('立即注册'));
    expect(screen.getByText('提交注册')).toBeInTheDocument();
    fireEvent.click(screen.getByText('返回登录'));

    // Offline demo login
    fireEvent.click(screen.getByText('离线演示模式免密体验'));
    expect(Session.getToken()).toBe('demo-access-token');
  });
});
