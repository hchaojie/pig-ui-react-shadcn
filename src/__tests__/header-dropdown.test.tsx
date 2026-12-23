import '@/i18n';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Header } from '@/layout/components/Header';
import { useUserInfoStore } from '@/stores/userInfo';
import { Session, STORAGE_KEYS } from '@/utils/storage';
import UserManagementPage from '@/views/admin/system/user';

describe('Base UI DropdownMenuGroup context regression tests', () => {
  beforeEach(() => {
    Session.set(STORAGE_KEYS.TOKEN, 'demo-access-token');
    useUserInfoStore.getState().setDemoUser();
  });

  it('opens Header user dropdown without throwing Base UI MenuGroupContext error #31', async () => {
    render(
      <MemoryRouter initialEntries={['/home']}>
        <TooltipProvider>
          <Header isMobile={false} onOpenMobileDrawer={() => {}} onOpenCommand={() => {}} />
        </TooltipProvider>
      </MemoryRouter>
    );

    const userTrigger = screen
      .getAllByRole('button', { name: /admin/i })
      .find((btn) => btn.getAttribute('aria-haspopup') === 'menu');
    expect(userTrigger).toBeDefined();
    fireEvent.click(userTrigger!);

    await waitFor(() => {
      expect(screen.getByText('个人中心')).toBeInTheDocument();
      expect(screen.getByText('退出登录')).toBeInTheDocument();
    });
  });

  it('opens DataTableViewOptions column visibility dropdown without throwing MenuGroupContext error #31', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <UserManagementPage />
        </MemoryRouter>
      </QueryClientProvider>
    );

    const viewBtn = await screen.findByRole('button', { name: /列显示/ });
    fireEvent.click(viewBtn);

    await waitFor(() => {
      expect(screen.getByText('切换展示列')).toBeInTheDocument();
    });
  });
});
