import { ConciergeBell } from 'lucide-react';
import { useCustomer } from '../../customer/context';
import { CenterState, OutlineButton, PrimaryButton, Screen, TableChip } from '../../components/customer/ui';

/* Figma: Customer Panel › Waiter Called */
const WaiterCalled = () => {
  const { base, tableLabel } = useCustomer();
  return (
    <Screen nav={false}>
      <CenterState
        icon={ConciergeBell}
        title="Your waiter is coming soon"
        actions={
          <>
            <PrimaryButton to={`${base}/menu`}>Order from Your Table Instead</PrimaryButton>
            <OutlineButton to={base}>Back</OutlineButton>
          </>
        }
      >
        <p>A team member will be at your table shortly to take your order.</p>
        <div className="mt-5">
          <TableChip label={tableLabel} />
        </div>
      </CenterState>
    </Screen>
  );
};

export default WaiterCalled;
