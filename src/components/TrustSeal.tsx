import { useTranslation } from 'react-i18next';

const sealCode = 'pgP9sQsEGONHIBBrO31WWxY6BVAww7Li';
const sealQuery = `?id=731279&Code=${sealCode}`;

export function TrustSeal() {
  const { t } = useTranslation();
  return (
    <div className="flex items-center">
      <a
        referrerPolicy="origin"
        target="_blank"
        rel="noopener"
        href={`https://trustseal.enamad.ir/${sealQuery}`}
        aria-label={t('footer.trustSeal', 'نماد اعتماد الکترونیکی')}
      >
        <img
          referrerPolicy="origin"
          src={`https://trustseal.enamad.ir/logo.aspx${sealQuery}`}
          alt=""
          style={{ cursor: 'pointer' }}
          {...{ code: sealCode }}
        />
      </a>
    </div>
  );
}
