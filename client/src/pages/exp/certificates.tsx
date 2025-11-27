// Certificate Gallery - View and verify blockchain certificates
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { ArrowLeft, Award, Shield, CheckCircle2, Clock, ExternalLink, Search, Send } from "lucide-react";
import { ShareToTXP } from "@/components/share-to-txp";
import type { Certification } from "@shared/schema";

interface CertificationWithCourse extends Certification {
  course?: {
    title: string;
    stream?: string;
  };
}

export default function Certificates() {
  const { user } = useAuth();
  const [verifyTokenId, setVerifyTokenId] = useState("");
  const [verificationResult, setVerificationResult] = useState<any>(null);

  const { data: certificates = [], isLoading } = useQuery<CertificationWithCourse[]>({
    queryKey: ["/api/certifications"],
    queryFn: async () => {
      const response = await fetch("/api/certifications");
      if (!response.ok) throw new Error("Failed to fetch certificates");
      const certs: Certification[] = await response.json();
      
      // Fetch course details for each certificate
      const certsWithCourses = await Promise.all(
        certs.map(async (cert) => {
          try {
            const courseResponse = await fetch(`/api/courses/${cert.courseId}`);
            if (courseResponse.ok) {
              const course = await courseResponse.json();
              return { ...cert, course: { title: course.title, stream: course.stream } };
            }
          } catch (error) {
            console.error("Error fetching course:", error);
          }
          return cert;
        })
      );
      
      return certsWithCourses;
    },
  });

  const handleVerify = async () => {
    if (!verifyTokenId.trim()) return;
    
    try {
      const response = await fetch(`/api/certifications/verify/${verifyTokenId}`);
      if (response.ok) {
        const result = await response.json();
        setVerificationResult(result);
      } else {
        setVerificationResult({ valid: false, message: "Certificate not found" });
      }
    } catch (error) {
      setVerificationResult({ valid: false, message: "Verification failed" });
    }
  };

  const mintedCerts = certificates.filter(c => c.certificateStatus === "minted");
  const pendingCerts = certificates.filter(c => c.certificateStatus === "pending" || c.certificateStatus === "minting");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/exp/portfolio">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Blockchain Certificates</h1>
              <p className="text-sm text-muted-foreground">NFT-verified credentials on Polygon</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Tabs defaultValue="my-certificates" className="space-y-6">
          <TabsList className="grid w-full md:w-auto md:inline-grid grid-cols-2">
            <TabsTrigger value="my-certificates" data-testid="tab-my-certificates">
              My Certificates ({certificates.length})
            </TabsTrigger>
            <TabsTrigger value="verify" data-testid="tab-verify">
              Verify Certificate
            </TabsTrigger>
          </TabsList>

          {/* My Certificates Tab */}
          <TabsContent value="my-certificates" className="space-y-6">
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading certificates...</div>
            ) : certificates.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Award className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">No certificates earned yet</p>
                  <Link href="/lxp/courses">
                    <Button data-testid="button-browse-courses">Browse Courses</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Minted Certificates */}
                {mintedCerts.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-green-600" />
                      <h2 className="text-xl font-bold">Minted NFT Certificates</h2>
                      <Badge variant="default" className="bg-green-600">
                        {mintedCerts.length}
                      </Badge>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {mintedCerts.map((cert) => (
                        <CertificateCard key={cert.id} certificate={cert} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Pending Certificates */}
                {pendingCerts.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-orange-600" />
                      <h2 className="text-xl font-bold">Pending Certificates</h2>
                      <Badge variant="secondary">{pendingCerts.length}</Badge>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {pendingCerts.map((cert) => (
                        <CertificateCard key={cert.id} certificate={cert} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          {/* Verify Certificate Tab */}
          <TabsContent value="verify" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Verify Certificate
                </CardTitle>
                <CardDescription>
                  Enter a token ID to verify the authenticity of a blockchain certificate
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter NFT Token ID..."
                    value={verifyTokenId}
                    onChange={(e) => setVerifyTokenId(e.target.value)}
                    data-testid="input-verify-token"
                  />
                  <Button
                    onClick={handleVerify}
                    disabled={!verifyTokenId.trim()}
                    data-testid="button-verify-certificate"
                  >
                    <Search className="w-4 h-4 mr-2" />
                    Verify
                  </Button>
                </div>

                {verificationResult && (
                  <div className={`p-4 rounded-md border ${
                    verificationResult.valid
                      ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800"
                      : "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800"
                  }`}>
                    {verificationResult.valid ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 font-semibold text-green-900 dark:text-green-100">
                          <CheckCircle2 className="w-5 h-5" />
                          Valid Certificate
                        </div>
                        {verificationResult.certificate && (
                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="font-medium">Course:</span>{" "}
                              {verificationResult.certificate.course?.title || "Unknown"}
                            </div>
                            <div>
                              <span className="font-medium">Tier:</span>{" "}
                              <span className="capitalize">{verificationResult.certificate.tier}</span>
                            </div>
                            <div>
                              <span className="font-medium">Issued:</span>{" "}
                              {new Date(verificationResult.certificate.issuedAt).toLocaleDateString()}
                            </div>
                            <div>
                              <span className="font-medium">Network:</span>{" "}
                              <span className="capitalize">{verificationResult.certificate.blockchainNetwork}</span>
                            </div>
                            {verificationResult.certificate.contractAddress && (
                              <div className="break-all">
                                <span className="font-medium">Contract:</span>{" "}
                                {verificationResult.certificate.contractAddress}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 font-semibold text-red-900 dark:text-red-100">
                        <ExternalLink className="w-5 h-5" />
                        {verificationResult.message || "Invalid certificate"}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// Certificate Card Component
function CertificateCard({ certificate }: { certificate: CertificationWithCourse }) {
  const isMinted = certificate.certificateStatus === "minted";
  
  return (
    <Card className="hover-elevate" data-testid={`card-certificate-${certificate.id}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-2 mb-2">
          <Badge variant={isMinted ? "default" : "secondary"} className={isMinted ? "bg-green-600" : ""}>
            {certificate.certificateStatus === "minted" && <CheckCircle2 className="w-3 h-3 mr-1" />}
            {certificate.certificateStatus === "minting" && <Clock className="w-3 h-3 mr-1" />}
            {certificate.certificateStatus?.toUpperCase() || "PENDING"}
          </Badge>
          <Badge variant="outline" className="capitalize">
            {certificate.tier}
          </Badge>
        </div>
        <CardTitle className="text-lg line-clamp-2">
          {certificate.course?.title || "Course Certificate"}
        </CardTitle>
        {certificate.course?.stream && (
          <Badge variant="secondary" className="w-fit text-xs">
            {certificate.course.stream}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Award className="w-4 h-4" />
            <span>Issued: {new Date(certificate.issuedAt!).toLocaleDateString()}</span>
          </div>
          {isMinted && certificate.mintedAt && (
            <div className="flex items-center gap-1 mt-1">
              <Shield className="w-4 h-4" />
              <span>Minted: {new Date(certificate.mintedAt).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        {isMinted && (
          <div className="space-y-2 pt-2 border-t text-xs">
            {certificate.tokenId && (
              <div>
                <span className="font-medium">Token ID:</span>{" "}
                <code className="bg-muted px-1 rounded">{certificate.tokenId}</code>
              </div>
            )}
            {certificate.blockchainNetwork && (
              <div>
                <span className="font-medium">Network:</span>{" "}
                <span className="capitalize">{certificate.blockchainNetwork.replace(/_/g, " ")}</span>
              </div>
            )}
            <div className="flex gap-2 mt-2">
              {certificate.ipfsHash && (
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  asChild
                >
                  <a
                    href={`https://ipfs.io/ipfs/${certificate.ipfsHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="button-view-ipfs"
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    View on IPFS
                  </a>
                </Button>
              )}
              <ShareToTXP
                type="certificate"
                title={certificate.course?.title || "Course Certificate"}
                description={`Blockchain-verified ${certificate.tier} tier certificate on ${certificate.blockchainNetwork?.replace(/_/g, " ")}!`}
                hashtags={[certificate.course?.stream || "learning", "blockchain", "NFT", "achievement"]}
                variant="outline"
                size="sm"
                className="flex-1"
              />
            </div>
          </div>
        )}
        
        {/* Share button for pending certificates too */}
        {!isMinted && (
          <div className="pt-2 border-t">
            <ShareToTXP
              type="certificate"
              title={certificate.course?.title || "Course Certificate"}
              description={`Earning my ${certificate.tier} tier certificate - stay tuned for blockchain verification!`}
              hashtags={[certificate.course?.stream || "learning", "achievement", "EXP"]}
              variant="outline"
              size="sm"
              className="w-full"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
