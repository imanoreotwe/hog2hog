defmodule Hog2hog.Repo do
  use Ecto.Repo,
    otp_app: :hog2hog,
    adapter: Ecto.Adapters.Postgres
end
