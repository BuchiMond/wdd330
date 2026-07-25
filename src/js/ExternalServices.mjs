const baseURL = import.meta.env.VITE_SERVER_URL;

// Convert the response body to JSON first, then check res.ok. This way,
// when the server sends back a 400 with error details in the body, those
// details are captured instead of discarded.
async function convertToJson(res) {
    const jsonResponse = await res.json();
    if (res.ok) {
        return jsonResponse;
    } else {
        // throw a custom object (instead of new Error(), which only accepts a
        // string) so the full error details from the server survive the throw.
        throw { name: "servicesError", message: jsonResponse };
    }
}

export default class ExternalServices {
    async checkout(order) {
        const response = await fetch(`${baseURL}checkout/`, {
            method: "POST",
            body: JSON.stringify(order),
            headers: {
                "Content-Type": "application/json",
            },
        });
        const data = await convertToJson(response);
        return data;
    }
}
