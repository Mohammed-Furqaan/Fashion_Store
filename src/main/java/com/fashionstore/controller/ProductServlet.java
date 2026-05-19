package com.fashionstore.controller;

import java.io.IOException;
import java.util.List;

import com.fashionstore.dao.CategoryDAO;
import com.fashionstore.dao.ProductDAO;
import com.fashionstore.daoimpl.CategoryDAOImpl;
import com.fashionstore.daoimpl.ProductDAOImpl;
import com.fashionstore.model.Category;
import com.fashionstore.model.Product;
import com.fashionstore.model.ProductVariant;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@WebServlet("/products")
public class ProductServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private ProductDAO productDAO;
    private CategoryDAO categoryDAO;

    @Override
    public void init() throws ServletException {
        productDAO = new ProductDAOImpl();
        categoryDAO = new CategoryDAOImpl();
    }

    @Override
    protected void doGet(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        List<Product> products = productDAO.getAllProducts();
        List<Category> categories = categoryDAO.getAllCategories();

        // Handle optional category filter
        String categoryParam = request.getParameter("category");
        List<Product> filteredProducts = products;
        if (categoryParam != null && !categoryParam.trim().isEmpty()) {
            try {
                int categoryId = Integer.parseInt(categoryParam.trim());
                filteredProducts = productDAO.getProductsByCategory(categoryId);
            } catch (NumberFormatException e) {
                // use full list
            }
        }

        // Context path for building correct URLs in JS
        String ctx = request.getContextPath();

        // Build productsJson — includes lowestPrice and defaultVariantId from variants
        StringBuilder productsJson = new StringBuilder("[");
        for (int i = 0; i < filteredProducts.size(); i++) {
            Product p = filteredProducts.get(i);
            if (i > 0) productsJson.append(",");

            // Fetch variants to get lowestPrice and defaultVariantId
            List<ProductVariant> variants = productDAO.getVariantsByProductId(p.getProductId());
            double lowestPrice = 0;
            int defaultVariantId = 0;
            if (variants != null && !variants.isEmpty()) {
                lowestPrice = variants.get(0).getPrice();
                defaultVariantId = variants.get(0).getVariantId();
                for (ProductVariant v : variants) {
                    if (v.getPrice() < lowestPrice) {
                        lowestPrice = v.getPrice();
                    }
                    // Prefer first in-stock variant as default
                    if (defaultVariantId == variants.get(0).getVariantId() && v.getStockQuantity() > 0) {
                        defaultVariantId = v.getVariantId();
                    }
                }
            }

            productsJson.append("{");
            productsJson.append("\"productId\":").append(p.getProductId()).append(",");
            productsJson.append("\"categoryId\":").append(p.getCategoryId()).append(",");
            productsJson.append("\"name\":\"").append(escapeJson(p.getName())).append("\",");
            productsJson.append("\"brand\":\"").append(escapeJson(p.getBrand())).append("\",");
            productsJson.append("\"imageUrl\":\"").append(escapeJson(p.getImageUrl() != null ? p.getImageUrl() : "")).append("\",");
            productsJson.append("\"discountPercent\":").append(p.getDiscountPercent()).append(",");
            productsJson.append("\"lowestPrice\":").append(lowestPrice).append(",");
            productsJson.append("\"defaultVariantId\":").append(defaultVariantId).append(",");
            productsJson.append("\"detailUrl\":\"").append(escapeJson(ctx + "/product-details?id=" + p.getProductId())).append("\",");
            productsJson.append("\"addToCartUrl\":\"").append(escapeJson(ctx + "/add-to-cart")).append("\",");
            productsJson.append("\"createdAt\":\"").append(p.getCreatedAt() != null ? p.getCreatedAt().toString() : "").append("\"");
            productsJson.append("}");
        }
        productsJson.append("]");

        // Build categoriesJson
        StringBuilder categoriesJson = new StringBuilder("[");
        for (int i = 0; i < categories.size(); i++) {
            Category c = categories.get(i);
            if (i > 0) categoriesJson.append(",");
            categoriesJson.append("{");
            categoriesJson.append("\"categoryId\":").append(c.getCategoryId()).append(",");
            categoriesJson.append("\"name\":\"").append(escapeJson(c.getName())).append("\"");
            categoriesJson.append("}");
        }
        categoriesJson.append("]");

        request.setAttribute("products", filteredProducts);
        request.setAttribute("categories", categories);
        request.setAttribute("productsJson", productsJson.toString());
        request.setAttribute("categoriesJson", categoriesJson.toString());

        request.getRequestDispatcher("/WEB-INF/views/products.jsp")
                .forward(request, response);
    }

    private String escapeJson(String s) {
        if (s == null) return "";
        StringBuilder sb = new StringBuilder(s.length() + 16);
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '\\': sb.append("\\\\"); break;
                case '"':  sb.append("\\\""); break;
                case '\n': sb.append("\\n");  break;
                case '\r': sb.append("\\r");  break;
                case '\t': sb.append("\\t");  break;
                default:   sb.append(c);      break;
            }
        }
        return sb.toString();
    }
}
