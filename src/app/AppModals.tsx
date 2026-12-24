import { CustomTextModal } from '../features/keyboard/ui/CustomTextModal';
import { MappingModal } from '../features/keyboard/ui/MappingModal';
import { SettingsModal } from '../features/keyboard/ui/SettingsModal';

export default function AppModals() {
  return (
    <>
      <CustomTextModal />
      <MappingModal />
      <SettingsModal />
    </>
  );
}
