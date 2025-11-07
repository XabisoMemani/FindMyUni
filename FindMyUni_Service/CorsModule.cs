using System.Web;

public class CorsModule : IHttpModule
{
    // Initializes the CORS module to handle cross-origin requests
    /// This allows the frontend (HTML/JS) to communicate with the WCF service
    public void Init(HttpApplication context)
    {
        context.BeginRequest += (sender, e) =>
        {
            var response = context.Response;

            response.Headers["Access-Control-Allow-Origin"] = "*";
            response.Headers["Access-Control-Allow-Methods"] = "POST, GET, OPTIONS";
            response.Headers["Access-Control-Allow-Headers"] = "Content-Type, SOAPAction";

            if (context.Request.HttpMethod == "OPTIONS")
            {
                response.StatusCode = 200;
                response.End();
            }
        };
    }

    public void Dispose() { }
}