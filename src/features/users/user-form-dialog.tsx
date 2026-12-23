import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { DictSelect } from '@/components/business/DictSelect';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { LoadingButton } from '@/components/ui/loading-button';
import { userFormSchema, type UserFormValues } from '@/features/users/schemas';
import { useTabDraft } from '@/stores/workspaceTabs';
import type { UserRecord } from '@/api/admin/user';

export interface UserFormDialogProps {
  open: boolean;
  initialUser?: UserRecord | null;
  submitting?: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: UserFormValues) => Promise<void> | void;
}

export function UserFormDialog({
  open,
  initialUser,
  submitting = false,
  onOpenChange,
  onSubmit,
}: UserFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      username: '',
      name: '',
      phone: '',
      email: '',
      deptId: '1',
      lockFlag: '0',
    },
  });

  useTabDraft(open && isDirty);

  useEffect(() => {
    if (!open) return;
    if (initialUser) {
      reset({
        userId: initialUser.userId,
        username: initialUser.username,
        name: initialUser.name ?? '',
        phone: initialUser.phone,
        email: initialUser.email ?? '',
        deptId: initialUser.deptId || '1',
        lockFlag: initialUser.lockFlag,
      });
    } else {
      reset({
        username: '',
        name: '',
        phone: '',
        email: '',
        deptId: '1',
        lockFlag: '0',
      });
    }
  }, [open, initialUser, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initialUser ? '编辑用户' : '新增用户'}</DialogTitle>
          <DialogDescription>填写用户基础资料与状态信息（支持草稿防丢保护）</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit((vals) => onSubmit(vals))} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="user-username">用户名</Label>
              <Input id="user-username" {...register('username')} disabled={Boolean(initialUser)} />
              {errors.username && <p className="text-xs text-destructive">{errors.username.message}</p>}
            </div>

            <div className="space-y-1">
              <Label htmlFor="user-name">姓名</Label>
              <Input id="user-name" {...register('name')} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="user-phone">手机号</Label>
              <Input id="user-phone" {...register('phone')} />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
            </div>

            <div className="space-y-1">
              <Label htmlFor="user-email">邮箱</Label>
              <Input id="user-email" {...register('email')} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="user-dept">部门 ID</Label>
              <Input id="user-dept" {...register('deptId')} />
              {errors.deptId && <p className="text-xs text-destructive">{errors.deptId.message}</p>}
            </div>

            <div className="space-y-1">
              <Label>账号状态</Label>
              <DictSelect
                type="lock_flag"
                value={watch('lockFlag')}
                onChange={(val) => setValue('lockFlag', val === '9' ? '9' : '0', { shouldDirty: true })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <LoadingButton type="submit" loading={submitting}>
              保存
            </LoadingButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
