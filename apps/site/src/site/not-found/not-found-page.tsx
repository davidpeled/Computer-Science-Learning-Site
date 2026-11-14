import { Link } from "react-router";
import { pageTitle } from "../config";
import { Container, Heading, Text, buttonStyles } from "@cs/design-system";

export function NotFoundPage() {
  return (
    <Container className="py-28">
      <title>{pageTitle("Page not found")}</title>
      <Heading as="h1" level={1}>
        This page does not exist.
      </Heading>
      <Text size="lg" className="mt-4">
        The link may be old, or the lesson may have moved. Search for it with <kbd className="font-mono">⌘K</kbd>, or
        start from the home page.
      </Text>
      <Link to="/" className={buttonStyles({ intent: "primary", size: "lg", className: "mt-8" })}>
        Go to the home page
      </Link>
    </Container>
  );
}
