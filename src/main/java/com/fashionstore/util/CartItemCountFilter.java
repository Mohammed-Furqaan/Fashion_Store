package com.fashionstore.util;

import java.io.IOException;
import java.util.List;

import com.fashionstore.dao.CartDAO;
import com.fashionstore.daoimpl.CartDAOImpl;
import com.fashionstore.model.Cart;
import com.fashionstore.model.CartItem;
import com.fashionstore.model.User;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.FilterConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.annotation.WebFilter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

/**
 * CartItemCountFilter — sets session attribute "cartItemCount" on every request
 * so the navbar badge always reflects the current cart state.
 *
 * DB migration note: ALTER TABLE products ADD COLUMN IF NOT EXISTS discount_percent DOUBLE DEFAULT 0;
 */
@WebFilter("/*")
public class CartItemCountFilter implements Filter {

    private CartDAO cartDAO;

    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
        cartDAO = new CartDAOImpl();
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        try {
            HttpServletRequest httpRequest = (HttpServletRequest) request;
            HttpSession session = httpRequest.getSession(false);

            if (session != null && session.getAttribute("loggedInUser") != null) {
                User user = (User) session.getAttribute("loggedInUser");
                Cart cart = cartDAO.getCartByUserId(user.getUserId());
                if (cart != null) {
                    List<CartItem> items = cartDAO.getCartItems(cart.getCartId());
                    session.setAttribute("cartItemCount", items != null ? items.size() : 0);
                } else {
                    session.setAttribute("cartItemCount", 0);
                }
            }
        } catch (Exception e) {
            // Swallow — never break the request pipeline due to cart count failure
        }

        chain.doFilter(request, response);
    }

    @Override
    public void destroy() {
        // No resources to release
    }
}
