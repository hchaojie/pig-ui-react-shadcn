import { z } from 'zod';

export const userFormSchema = z.object({
  userId: z.string().optional(),
  username: z.string().min(2, '用户名至少 2 位').max(32, '用户名最多 32 位'),
  name: z.string().min(1, '请输入姓名'),
  phone: z.string().regex(/^1\d{10}$/, '请输入 11 位有效手机号'),
  email: z.string().email('邮箱格式不正确').optional().or(z.literal('')),
  deptId: z.string().min(1, '请选择所属部门'),
  lockFlag: z.enum(['0', '9']),
});

export type UserFormValues = z.infer<typeof userFormSchema>;
