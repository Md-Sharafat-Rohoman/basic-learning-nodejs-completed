import type { IncomingMessage, ServerResponse } from "http";
import { insertProduct, readProduct } from "../service/product.service";
import type { IProduct } from "../type/product.type";
import { parseBody } from "../utility/parseBody";
import { sendResponse } from "../utility/sendResponse";

export const productController = async (req: IncomingMessage, res: ServerResponse) => {
    const url = req.url;
    const method = req.method;

    const urlPath = url?.split('/');
    const id = urlPath && urlPath[1] === "products" ? Number(urlPath[2]) : null;

    if (url === '/products' && method === 'GET') {
        try {
            const products = readProduct();
            sendResponse(res, 200, true, "Product retrived successfully", products)
        }
        catch (error) {
            sendResponse(res, 500, false, "Something went wrong", error);
        }
    }
    else if (method === 'GET' && id !== null) {
        try {
            const products = readProduct();
            const product = products.find((p: IProduct) => p.id === id);
            if (!product) {
                sendResponse(res, 404, false, "Product Not Found", null)
            }
            sendResponse(res, 200, true, "Product retrived successfully", product)
        }
        catch (error) {
            sendResponse(res, 500, false, "Something went wrong", error);
        }

    }
    else if (method === 'POST' && url === '/products') {
        try {
            const body = await parseBody(req);
            const products = readProduct();
            const newProduct = {
                id: Date.now(),
                ...body
            }
            products.push(newProduct)
            insertProduct(products);
            sendResponse(res, 200, true, "Product Created successfully", newProduct);
        }
        catch (error) {
            sendResponse(res, 500, false, "Something went wrong", error);
        }
    }
    else if (method === 'PUT' && id !== null) {
        try {
            const body = await parseBody(req);
            const products = readProduct();

            const index = products.findIndex((p: IProduct) => p.id === id);
            if (index < 0) {
                sendResponse(res, 404, false, "Product Not Found", null);
            }
            products[index] = { id: products[index].id, ...body };
            // products[index] = { ...products[index], ...body };
            insertProduct(products)
            sendResponse(res, 200, true, "Product Updated successfully", products[index]);
        }
        catch (error) {
            sendResponse(res, 500, false, "Something went wrong", error);
        }
    }
    else if (method === 'DELETE' && id !== null) {
        try {
            const products = readProduct();
            const index = products.findIndex((p: IProduct) => p.id === id);

            if (index < 0) {
                sendResponse(res, 404, false, "Product Not Found", null);
            }
            products.splice(index, 1);
            insertProduct(products);
            sendResponse(res, 200, true, "Product Deleted successfully", products);
        }
        catch (error) {
            sendResponse(res, 500, false, "Something went wrong", error);
        }

    }

    else {
        sendResponse(res, 500, false, "Product Not Found", null)
    }

}