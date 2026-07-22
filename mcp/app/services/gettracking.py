import httpx

BASE_URL = "https://shipmentapi.vercel.app/api/shipments"

async def get_tracking(order_id: str):
    """
    Fetch shipment details from Shipment API.
    """

    url = f"{BASE_URL}/{order_id}"

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.get(url)

    # Raise an exception for 4xx/5xx responses
    response.raise_for_status()

    return response.json()