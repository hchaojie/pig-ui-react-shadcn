import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { useUserInfoStore } from '@/stores/userInfo';
import { Session, STORAGE_KEYS } from '@/utils/storage';
import MenuManagementPage from '@/views/admin/system/menu';
import UserManagementPage from '@/views/admin/system/user';

function renderWithProviders(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Phase 4 column.meta DataTable CRUD engine & showcase modules', () => {
  beforeEach(() => {
    Session.set(STORAGE_KEYS.TOKEN, 'demo-access-token');
    useUserInfoStore.getState().setDemoUser();
  });

  it('renders UserManagementPage with auto-generated column.meta filters and filters rows cleanly', async () => {
    renderWithProviders(<UserManagementPage />);

    await waitFor(() => {
      expect(screen.getByText('admin')).toBeInTheDocument();
      expect(screen.getByText('zhangsan')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('搜索用户名...');
    fireEvent.change(searchInput, { target: { value: 'zhangsan' } });

    expect(screen.getByText('zhangsan')).toBeInTheDocument();
    expect(screen.queryByText('lisi')).not.toBeInTheDocument();
  });

  it('renders MenuManagementPage tree table and filters by keyword', () => {
    renderWithProviders(<MenuManagementPage />);
    expect(screen.getByText('权限管理')).toBeInTheDocument();
    expect(screen.getByText('用户管理')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('搜索菜单名称...'), {
      target: { value: '代码生成' },
    });
    expect(screen.getByText('代码生成表')).toBeInTheDocument();
  });
});
