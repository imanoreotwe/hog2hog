defmodule Hog2hogWeb.PageController do
  use Hog2hogWeb, :controller

  def home(conn, _params) do
    render(conn, :home)
  end
end
