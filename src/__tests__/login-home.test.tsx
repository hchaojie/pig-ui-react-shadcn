import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import LoginPage from '@/views/login';
import { Session } from '@/utils/storage';

describe('LoginPage flows', () => {
  it('renders password/SMS/register tabs and supports one-click demo mode entry', () => {
    Session.clear();
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.getByText('密码登录')).toBeInTheDocument();
    expect(screen.getByText('短信登录')).toBeInTheDocument();
    expect(screen.getByText('账号注册')).toBeInTheDocument();

    fireEvent.click(screen.getByText('离线演示模式免密体验'));
    expect(Session.getToken()).toBe('demo-access-token');
  });
});
