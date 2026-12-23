import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { IconSelector } from '@/components/business/IconSelector';
import { getDefaultMenuIcon, resolveIconComponent } from '@/lib/icons';

describe('Menu icon resolution & IconSelector', () => {
  it('resolves ele-*, iconfont classes, and route-path default fallbacks accurately', () => {
    expect(getDefaultMenuIcon('/admin/system/user/index')).toBe('ele-User');
    expect(getDefaultMenuIcon('/admin/dict/index')).toBe('ele-Collection');
    expect(getDefaultMenuIcon('/gen/datasource/index')).toBe('ele-Coin');

    const userIcon = resolveIconComponent('iconfont icon-yonghuguanli');
    const eleUserIcon = resolveIconComponent('ele-User');
    const fallbackUserIcon = resolveIconComponent('', '/admin/system/user/index');
    expect(userIcon).toBe(eleUserIcon);
    expect(fallbackUserIcon).toBe(eleUserIcon);
  });

  it('opens IconSelector popover, filters icons by keyword, and emits selected icon name', async () => {
    const onChange = vi.fn();
    render(<IconSelector value="ele-HomeFilled" onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: /首页/ }));

    const searchInput = await screen.findByPlaceholderText(/搜索中文名或 ele-\*/);
    const tabsRoot = document.querySelector('[data-slot="tabs"]');
    expect(tabsRoot?.getAttribute('data-orientation')).toBe('horizontal');
    expect(tabsRoot?.className).toContain('flex-col');

    fireEvent.change(searchInput, { target: { value: '数据源' } });

    const dbBtn = await screen.findByRole('button', { name: /数据源 ele-Coin/ });
    fireEvent.click(dbBtn);

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith('ele-Coin');
    });
  });
});
