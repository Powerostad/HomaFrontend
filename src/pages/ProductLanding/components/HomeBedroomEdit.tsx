import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSiteTranslation } from '@/i18n/siteCopy';
import { BEDROOM_EDIT_PATH } from '@/analytics/campaignMeasurement';
import { campaignStateCopy, loadCampaignOffer, type CampaignOffer } from '@/services/campaignAdmission';
import './home-bedroom-edit.css';

export function HomeBedroomEdit() {
  const { siteText: copy } = useSiteTranslation();
  const [offer, setOffer] = useState<CampaignOffer>();
  useEffect(() => {
    const request = new AbortController();
    void loadCampaignOffer(request.signal).then(result => {
      if (!request.signal.aborted && result.success) setOffer(result.data);
    });
    return () => request.abort();
  }, []);

  if (!offer) return null;
  return <section className="home-bedroom-edit" aria-labelledby="home-bedroom-title">
    <div>
      <p className="home-bedroom-name" lang="en">The Bedroom Edit</p>
      <h2 id="home-bedroom-title">{copy('طراحی اتاق خواب، روی عکس اتاق خودت')}</h2>
      <p>{copy(campaignStateCopy[offer.state])}</p>
    </div>
    <div className="home-bedroom-links">
      <Link to={BEDROOM_EDIT_PATH}>{copy('دیدن جزئیات بسته')}</Link>
      <Link to="/studio/projects">{copy('ادامهٔ پروژه')}</Link>
    </div>
  </section>;
}
