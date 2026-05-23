-- Migration 009: Add Trigger to generate referral codes for new users
-- Ensures every new user has a unique referral code automatically

CREATE OR REPLACE FUNCTION public.generate_referral_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.referral_code IS NULL THEN
    NEW.referral_code := 'RESET' || UPPER(LEFT(REPLACE(gen_random_uuid()::text, '-', ''), 8));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_generate_referral_code ON public.profiles;
CREATE TRIGGER tr_generate_referral_code
BEFORE INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.generate_referral_code();

-- Function to resolve referral code and set referred_by
CREATE OR REPLACE FUNCTION public.accept_referral(target_referral_code TEXT)
RETURNS void AS $
DECLARE
    referrer_id UUID;
BEGIN
    SELECT id INTO referrer_id FROM profiles WHERE referral_code = target_referral_code;
    IF referrer_id IS NOT NULL AND referrer_id != auth.uid() THEN
        UPDATE profiles SET referred_by = referrer_id WHERE id = auth.uid() AND referred_by IS NULL;
    END IF;
END;
$ LANGUAGE plpgsql SECURITY DEFINER;
