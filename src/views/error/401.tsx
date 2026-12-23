import { useNavigate } from 'react-router';
import { PageContainer } from '@/components/layout/page-container';
import { ForbiddenState } from '@/components/layout/status-states';
import { Button } from '@/components/ui/button';

export default function Error401() {
  const navigate = useNavigate();
  return (
    <PageContainer>
      <ForbiddenState
        action={
          <Button onClick={() => navigate('/home', { replace: true })}>返回首页</Button>
        }
      />
    </PageContainer>
  );
}
