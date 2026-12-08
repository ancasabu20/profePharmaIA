"""
Infrastructure adapter for Colombia Open Data (datos.gov.co) SODA API.
Validates INVIMA CUM status and Vital Unavailables (shortage alerts).
"""
import httpx
from src.core.config import settings


async def query_invima_open_data(medication_name: str) -> dict:
    token = medication_name.strip().upper().split()[0]
    if len(token) < 3:
        return {
            "invima_status": "UNVERIFIED",
            "cum_code": "N/A",
            "registrosanitario": "N/A",
            "titular": "Unknown",
            "shortage_alert": False,
        }

    async with httpx.AsyncClient(timeout=10.0) as http:
        cum_records = []
        try:
            res = await http.get(
                settings.INVIMA_CUM_ENDPOINT,
                params={
                    "$where": f"upper(producto) like '%{token}%' AND estadoregistro = 'Vigente'",
                    "$limit": 1,
                },
            )
            if res.status_code == 200:
                cum_records = res.json()
        except Exception:
            cum_records = []

        shortage_alert = False
        try:
            short_res = await http.get(
                settings.INVIMA_SHORTAGE_ENDPOINT,
                params={"$q": token, "$limit": 1},
            )
            if short_res.status_code == 200 and len(short_res.json()) > 0:
                shortage_alert = True
        except Exception:
            shortage_alert = False

    if cum_records:
        rec = cum_records[0]
        exp = rec.get("expedientecum", "")
        cons = rec.get("consecutivocum", "")
        cum_code = f"{exp}-{str(cons).zfill(2)}" if exp else "VIGENTE"
        return {
            "invima_status": rec.get("estadoregistro", "Vigente").upper(),
            "cum_code": cum_code,
            "registrosanitario": rec.get("registrosanitario", "N/A"),
            "titular": rec.get("titular", "Authorized Lab"),
            "shortage_alert": shortage_alert,
        }

    return {
        "invima_status": "NOT_FOUND_IN_CUM",
        "cum_code": "PENDING_MANUAL_CHECK",
        "registrosanitario": "N/A",
        "titular": "N/A",
        "shortage_alert": shortage_alert,
    }
