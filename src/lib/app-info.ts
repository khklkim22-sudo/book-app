import packageJson from "../../package.json";

// 앱 정보(PRD F12, DECISIONS 2026-12-15 Q19·Q20). 내 정보 '앱 정보'와 /privacy가 함께 쓴다
// 문의 메일은 문의용 메일을 만든 뒤 여기에만 넣으면 된다. 비어 있으면 '문의하기'는 "준비 중"
export const OPERATOR_NAME = "밑줄지기";
export const CONTACT_EMAIL = "";
export const APP_VERSION = packageJson.version;
export const PRIVACY_EFFECTIVE_DATE = "2026년 12월 15일";
