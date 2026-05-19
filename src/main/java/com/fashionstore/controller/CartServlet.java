package com.fashionstore.controller;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.HashMap;
import java.util.Map;

import com.fashionstore.dao.CartDAO;
import com.fashionstore.dao.ProductDAO;
import com.fashionstore.daoimpl.CartDAOImpl;
import com.fashionstore.daoimpl.ProductDAOImpl;
import com.fashionstore.model.Cart;
import com.fashionstore.model.CartItem;
import com.fashionstore.model.Product;
import com.fashionstore.model.ProductVariant;
import com.fashionstore.model.User;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

@WebServlet("/cart")
public class CartServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private CartDAO cartDAO;
    private ProductDAO productDAO;

    @Override
    public void init() throws ServletException {
        cartDAO = new CartDAOImpl();
        productDAO = new ProductDAOImpl();
    }

    @Override
    protected void doGet(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        HttpSession session = request.getSession(false);

        if (session == null || session.getAttribute("loggedInUser") == null) {
            response.sendRedirect(request.getContextPath() + "/login");
            return;
        }

        User user = (User) session.getAttribute("loggedInUser");
        Cart cart = cartDAO.getCartByUserId(user.getUserId());

        if (cart == null) {
            // No cart yet — show empty cart
            request.setAttribute("cartItems", new ArrayList<>());
            request.setAttribute("cartItemDetails", new HashMap<>());
            request.setAttribute("total", 0.0);
            request.getRequestDispatcher("/WEB-INF/views/cart.jsp").forward(request, response);
            return;
        }

        List<CartItem> cartItems = cartDAO.getCartItems(cart.getCartId());
        double total = cartDAO.getCartTotal(cart.getCartId());

        // Build a map of variantId -> {variant, product} for the JSP to use
        Map<Integer, ProductVariant> variantMap = new HashMap<>();
        Map<Integer, Product> productMap = new HashMap<>();

        if (cartItems != null) {
            for (CartItem item : cartItems) {
                ProductVariant variant = productDAO.getVariantById(item.getVariantId());
                if (variant != null) {
                    variantMap.put(item.getVariantId(), variant);
                    Product product = productDAO.getProductById(variant.getProductId());
                    if (product != null) {
                        productMap.put(item.getVariantId(), product);
                    }
                }
            }
        }

        request.setAttribute("cartItems", cartItems != null ? cartItems : new ArrayList<>());
        request.setAttribute("variantMap", variantMap);
        request.setAttribute("productMap", productMap);
        request.setAttribute("total", total);

        request.getRequestDispatcher("/WEB-INF/views/cart.jsp").forward(request, response);
    }
}
