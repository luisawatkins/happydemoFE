import React, { ReactNode, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setFeatureCountValidation } from '../../store/feature/reducer';

interface FeaturePermissionProps {
  id: string;
  children: (isEnabled: boolean) => ReactNode;
}

const FeatureGate = ({ id, children }: FeaturePermissionProps): ReactNode => {
  const dispatch = useAppDispatch();
  const permissions = useAppSelector(
    (state) => state.featureReducer.permissions
  );
  const featureCountValidation = useAppSelector(
    (state) => state.featureReducer.featureCountValidation
  );
  const permissionCount = useAppSelector(
    (state) => state.featureReducer.permissionCount
  );
  const demoStepsDetails = useAppSelector(
    (state) => state.demoReducer.demoByStepResponse
  );
  const [isVoiceoverAllowed, setIsVoiceoverAllowed] = useState<boolean | null>(
    null
  );

  useEffect(() => {
    if (
      id === 'voiceover_credits' &&
      !featureCountValidation?.voiceover_credits
    ) {
      creditFunction();
    }
  }, [id, permissionCount, demoStepsDetails]);


  const creditFunction = () => {
    const validationResult: Record<
      string,
      { quota: number; used: number; valid: boolean }
    > = {};

    permissionCount?.forEach((feature: { key: string; value: string }) => {
      if (feature.key === 'voiceover_credits') {
        const quotaValue = Number(feature.value) || 0;
        const used = demoStepsDetails?.aiVoice?.length ?? 0;

        validationResult[feature.key] = {
          quota: quotaValue,
          used,
          valid: quotaValue > used,
        };
      }
    });

    const finalCount = { ...featureCountValidation, ...validationResult };
    dispatch(setFeatureCountValidation(finalCount));

    const { quota = 0, used = 0 } = finalCount.voiceover_credits || {};
    setIsVoiceoverAllowed(quota > used);
  };

  if (id === 'voiceover_credits') {
    if (isVoiceoverAllowed === null) return null;
    return children(isVoiceoverAllowed);
  }

  const isEnabled = !!permissions?.[id];
  return children(isEnabled);
};

export default FeatureGate;
