import httpx
from fastapi import HTTPException

BASE_URL = "http://localhost:7000/api/shipments"

# Shared timeout for all requests
TIMEOUT = httpx.Timeout(20.0)


async def _post(endpoint: str, order_id: str):
    """
    Helper function to send POST requests to the Shipment API.
    """

    if not order_id or not order_id.strip():
        raise HTTPException(
            status_code=400,
            detail="orderId is required."
        )

    payload = {
        "orderId": order_id
    }

    try:
        async with httpx.AsyncClient(timeout=TIMEOUT) as client:
            response = await client.post(
                f"{BASE_URL}/{endpoint}",
                json=payload
            )

        response.raise_for_status()

        return response.json()

    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=exc.response.status_code,
            detail=f"Shipment API Error: {exc.response.text}"
        )

    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to connect to Shipment API: {str(exc)}"
        )


async def what_is_my_order(order_id: str):
    """
    Returns complete order details.
    Endpoint:
        POST /api/shipments/whatIsMyOrder
    """

    return await _post(
        endpoint="whatIsMyOrder",
        order_id=order_id
    )


async def get_order_status(order_id: str):
    """
    Returns current shipment status.
    Endpoint:
        POST /api/shipments/getOrderStatus
    """

    return await _post(
        endpoint="getOrderStatus",
        order_id=order_id
    )


async def who_send_me_order(order_id: str):
    """
    Returns courier/sender information.
    Endpoint:
        POST /api/shipments/whoSendMeOrder
    """

    return await _post(
        endpoint="whoSendMeOrder",
        order_id=order_id
    )