package com.fashionstore.controller;

import java.io.IOException;
import java.util.ArrayList;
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

@WebServlet("/product-details")
public class ProductDetailsServlet extends HttpServlet {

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

        String productIdParam = request.getParameter("id");

        if (productIdParam == null || productIdParam.isEmpty()) {
            response.sendRedirect(request.getContextPath() + "/products");
            return;
        }

        int productId;
        try {
            productId = Integer.parseInt(productIdParam);
        } catch (NumberFormatException e) {
            response.sendRedirect(request.getContextPath() + "/products");
            return;
        }

        Product product = productDAO.getProductById(productId);

        if (product == null) {
            response.sendRedirect(request.getContextPath() + "/products");
            return;
        }

        List<ProductVariant> variants = productDAO.getVariantsByProductId(productId);

        // Get category
        Category category = categoryDAO.getCategoryById(product.getCategoryId());

        // Get related products (same category, excluding current product, max 4)
        List<Product> allRelated = productDAO.getProductsByCategory(product.getCategoryId());
        List<Product> relatedProducts = new ArrayList<>();
        for (Product p : allRelated) {
            if (p.getProductId() != productId) {
                relatedProducts.add(p);
                if (relatedProducts.size() >= 4) break;
            }
        }

        // Build variantsJson manually
        // DB migration: ALTER TABLE products ADD COLUMN IF NOT EXISTS discount_percent DOUBLE DEFAULT 0;
        StringBuilder variantsJson = new StringBuilder("[");
        for (int i = 0; i < variants.size(); i++) {
            ProductVariant v = variants.get(i);
            if (i > 0) variantsJson.append(",");
            variantsJson.append("{");
            variantsJson.append("\"variantId\":").append(v.getVariantId()).append(",");
            variantsJson.append("\"size\":\"").append(escapeJson(v.getSize())).append("\",");
            variantsJson.append("\"color\":\"").append(escapeJson(v.getColor())).append("\",");
            variantsJson.append("\"price\":").append(v.getPrice()).append(",");
            variantsJson.append("\"stockQuantity\":").append(v.getStockQuantity());
            variantsJson.append("}");
        }
        variantsJson.append("]");

        request.setAttribute("product", product);
        request.setAttribute("variants", variants);
        request.setAttribute("category", category);
        request.setAttribute("relatedProducts", relatedProducts);
        request.setAttribute("variantsJson", variantsJson.toString());

        request.getRequestDispatcher("/WEB-INF/views/product-details.jsp")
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
