import request from '@/utils/request';

export function registerUser(data: { username: string; password: string; phone: string }) {
  return request({
    url: '/admin/register/user',
    method: 'post',
    headers: { skipToken: true },
    data,
  });
}

export function resetExpiredPassword(data: {
  username: string;
  password: string;
  newpassword1: string;
}) {
  return request({
    url: '/admin/register/password',
    method: 'put',
    headers: { skipToken: true },
    data,
  });
}
