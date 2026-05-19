package com.fashionstore.controller;

import java.io.IOException;
import java.io.PrintWriter;

import com.fashionstore.dao.CartDAO;
import com.fashionstore.daoimpl.CartDAOImpl;

import jakarta.servlet.ServletException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@WebServlet("/update-cart-quantity")
public class UpdateCartQuantityServlet extends HttpServlet {

    private static final long serialVersionUID = 1L;

    private CartDAO cartDAO;

    @Override
    public void init() throws ServletException {
        cartDAO = new CartDAOImpl();
    }

    @Override
    protected void doPost(HttpServletRequest request,
            HttpServletResponse response)
            throws ServletException, IOException {

        // Support both fetch (JSON response) and form submit (redirect)
        String acceptHeader = request.getHeader("Accept");
        boolean wantsJson = acceptHeader != null && acceptHeader.contains("application/json");
        String xRequestedWith = request.getHeader("X-Requested-With");
        boolean isAjax = "XMLHttpRequest".equals(xRequestedWith) || wantsJson;

        try {
            int cartItemId = Integer.parseInt(request.getParameter("cartItemId"));
            int quantity = Integer.parseInt(request.getParameter("quantity"));
            if (quantity < 1) quantity = 1;

            boolean success = cartDAO.updateCartItemQuantity(cartItemId, quantity);

            if (isAjax) {
                response.setContentType("application/json");
                response.setCharacterEncoding("UTF-8");
                PrintWriter out = response.getWriter();
                out.print("{\"success\":" + success + "}");
                out.flush();
            } else {
                response.sendRedirect(request.getContextPath() + "/cart");
            }
        } catch (NumberFormatException e) {
            if (isAjax) {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                response.setContentType("application/json");
                PrintWriter out = response.getWriter();
                out.print("{\"success\":false,\"error\":\"Invalid parameters\"}");
                out.flush();
            } else {
                response.sendRedirect(request.getContextPath() + "/cart");
            }
        }
    }
}
